import httpx
import json
from services.embeddings import search_similar

OLLAMA_URL = "http://localhost:11434"
LLM_MODEL = "mistral:latest"


async def check_ollama() -> bool:
    """Check if Ollama is running."""
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            return response.status_code == 200
    except Exception:
        return False


async def generate_answer(question: str, doc_id: int = None) -> tuple[str, list[str]]:
    """Generate answer using RAG pipeline."""
    # Get relevant chunks
    similar_chunks = await search_similar(question, top_k=4)

    if doc_id:
        similar_chunks = [c for c in similar_chunks if c["doc_id"] == doc_id]

    sources = [c["chunk_text"][:200] + "..." for c in similar_chunks[:3]]

    if similar_chunks:
        context = "\n\n".join([c["chunk_text"] for c in similar_chunks[:4]])
        prompt = f"""You are NeuroDesk, an intelligent document assistant. 
Answer the question based on the provided context. Be concise and helpful.
If the answer is not in the context, say so clearly.

Context:
{context}

Question: {question}

Answer:"""
    else:
        prompt = f"""You are NeuroDesk, an intelligent assistant.
Answer this question helpfully and concisely: {question}"""

    full_answer = ""
    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/generate",
                json={"model": LLM_MODEL, "prompt": prompt, "stream": True}
            ) as response:
                async for line in response.aiter_lines():
                    if line.strip():
                        data = json.loads(line)
                        if "response" in data:
                            full_answer += data["response"]
    except Exception as e:
        raise Exception(f"Ollama LLM failed. Is Ollama running with mistral? Error: {str(e)}")

    return full_answer, sources


async def generate_answer_stream(question: str, doc_id: int = None):
    """Stream answer tokens via generator."""
    # Skip search for very short queries
    if len(question.strip()) < 5:
        similar_chunks = []
    else:
        # Increase top_k if doc_id is provided to catch specific chunks
        k = 50 if doc_id else 8
        similar_chunks = await search_similar(question, top_k=k)

    # Filter by similarity threshold (distance < 1.3 is generally 'relevant')
    # Relax threshold for specific doc focus to ensure we get context
    # L2 distance: lower is better. On some systems/models, scores can be higher.
    threshold = 2.0 if doc_id else 1.5
    similar_chunks = [c for c in similar_chunks if c.get("score", 0) < threshold]
    
    if similar_chunks:
        print(f"🔍 Found {len(similar_chunks)} chunks for query. Best score: {similar_chunks[0]['score']:.4f}")

    doc_name = None
    if doc_id:
        try:
            from models.database import get_connection
            conn = get_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT name FROM documents WHERE id = ?", (doc_id,))
            row = cursor.fetchone()
            if row:
                doc_name = row["name"]
            conn.close()
        except:
            pass

    # If focused but no results, try getting first few chunks of the doc as fallback
    if doc_id and not similar_chunks:
        print(f"⚠️ No relevant chunks found for doc_id {doc_id}, using fallback.")
        similar_chunks = await search_similar(question, top_k=100)
        similar_chunks = [c for c in similar_chunks if c["doc_id"] == doc_id][:4]

    sources = [c["chunk_text"][:150] for c in similar_chunks[:3]]

    if similar_chunks:
        # Use more context if doc_id is provided to catch more details
        chunk_limit = 10 if doc_id else 4
        context = "\n\n".join([c["chunk_text"] for c in similar_chunks[:chunk_limit]])
        if doc_name:
            context_header = f"You are currently discussing the document: {doc_name}\n\nContext from document:"
        else:
            context_header = "Context from documents:"
            
        prompt = f"""You are NeuroDesk, an intelligent document assistant.
Answer the question based on the provided context. Be concise and helpful.
If the answer is not in the context, say so clearly.

{context_header}
{context}

Question: {question}

Answer:"""
    else:
        if doc_name:
            prompt = f"""You are NeuroDesk, an intelligent assistant.
The user is asking about the document '{doc_name}', but I couldn't find specific matching text.
Answer this question generally or based on your knowledge: {question}"""
        else:
            prompt = f"""You are NeuroDesk, an intelligent assistant.
Answer this question helpfully and concisely: {question}"""

    yield json.dumps({"type": "sources", "data": sources}) + "\n"

    print(f"Calling Ollama with prompt length: {len(prompt)}") # Debug
    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/generate",
                json={"model": LLM_MODEL, "prompt": prompt, "stream": True}
            ) as response:
                print(f"Ollama connected, status: {response.status_code}") # Debug
                async for line in response.aiter_lines():
                    if line.strip():
                        data = json.loads(line)
                        if "response" in data:
                            token = data["response"]
                            print(f"Token: {token}") # Debug
                            yield json.dumps({"type": "token", "data": token}) + "\n"
                        if data.get("done"):
                            print("Stream Done") # Debug
                            yield json.dumps({"type": "done"}) + "\n"
    except Exception as e:
        error_msg = f"{type(e).__name__}: {str(e)}"
        print(f"🔴 Stream Error: {error_msg}")
        yield json.dumps({"type": "error", "data": error_msg}) + "\n"


async def generate_quiz(text: str) -> list[dict]:
    """Generate multiple choice quiz from document text."""
    prompt = f"""Generate a 5-question multiple choice quiz.
Return ONLY a valid JSON array.

Format:
[
  {{
    "question": "Question?",
    "options": ["A) opt1", "B) opt2", "C) opt3", "D) opt4"],
    "answer": "A) opt1"
  }}
]

Text:
{text[:1000]}

JSON:"""

    full_response = ""
    try:
        print(f"📡 Generating quiz from {len(text[:1000])} characters...")
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/generate",
                json={"model": LLM_MODEL, "prompt": prompt, "stream": True}
            ) as response:
                async for line in response.aiter_lines():
                    if line.strip():
                        data = json.loads(line)
                        if "response" in data:
                            token = data["response"]
                            full_response += token
                            print(token, end="", flush=True)

        # Extract JSON from response
        start = full_response.find("[")
        end = full_response.rfind("]") + 1
        if start >= 0 and end > start:
            quiz_data = json.loads(full_response[start:end])
            return quiz_data
        else:
            raise Exception("Could not find JSON array in model response")
    except Exception as e:
        print(f"\n❌ Quiz parsing raw response (first 500 chars): {full_response[:500]}...")
        # Fallback: simple regex-like search if json.loads fails directly
        try:
            import re
            match = re.search(r'\[\s*\{.*\}\s*\]', full_response, re.DOTALL)
            if match:
                return json.loads(match.group(0))
        except:
            pass
        raise Exception(f"Quiz generation failed: {str(e)}")


async def summarize_text(text: str) -> str:
    """Summarize text using Ollama."""
    prompt = f"""Summarize the following text in 2-3 sentences:

{text[:2000]}

Summary:"""

    full_response = ""
    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/generate",
                json={"model": LLM_MODEL, "prompt": prompt, "stream": True}
            ) as response:
                async for line in response.aiter_lines():
                    if line.strip():
                        data = json.loads(line)
                        if "response" in data:
                            full_response += data["response"]
        return full_response.strip()
    except Exception as e:
        return "Summary unavailable — Ollama not running."