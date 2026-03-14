import httpx
import json
import asyncio

OLLAMA_URL = "http://127.0.0.1:11434"
LLM_MODEL = "mistral"

async def reproduce():
    # Large prompt simulation (~9281 chars)
    context = "Relevant information " * 500 
    question = "What is the meaning of this information?"
    prompt = f"Context: {context}\n\nQuestion: {question}\n\nAnswer:"
    
    print(f"Calling Ollama with prompt length: {len(prompt)}")
    
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/generate",
                json={"model": LLM_MODEL, "prompt": prompt, "stream": True}
            ) as response:
                print(f"Ollama connected, status: {response.status_code}")
                async for line in response.aiter_lines():
                    if line.strip():
                        data = json.loads(line)
                        if "response" in data:
                            print(data["response"], end="", flush=True)
                        if data.get("done"):
                            print("\nStream Done")
    except Exception as e:
        print(f"\n🔴 Stream Error: {str(e)}")

if __name__ == "__main__":
    asyncio.run(reproduce())
