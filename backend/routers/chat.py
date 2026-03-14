from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from models.database import get_connection
from services.rag import generate_answer_stream, check_ollama

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatRequest(BaseModel):
    question: str
    doc_id: int | None = None


@router.post("/")
async def chat(request: ChatRequest):
    if not request.question.strip():
        raise HTTPException(400, "Question cannot be empty")

    ollama_ok = await check_ollama()
    if not ollama_ok:
        raise HTTPException(503, "Ollama is not running. Please start Ollama and try again.")

    full_answer = ""
    sources = []

    async def stream_and_save():
        nonlocal full_answer, sources
        try:
            async for chunk in generate_answer_stream(request.question, request.doc_id):
                import json
                try:
                    data = json.loads(chunk.strip())
                    if data["type"] == "sources":
                        sources = data["data"]
                    elif data["type"] == "token":
                        full_answer += data["data"]
                except:
                    pass
                yield chunk
        finally:
            # Save to DB even if client disconnects during stream
            if full_answer.strip():
                try:
                    conn = get_connection()
                    cursor = conn.cursor()
                    import json
                    cursor.execute(
                        "INSERT INTO chats (doc_id, question, answer, sources) VALUES (?, ?, ?, ?)",
                        (request.doc_id, request.question, full_answer, json.dumps(sources))
                    )
                    conn.commit()
                    conn.close()
                    print(f"✅ Chat saved: {request.question[:30]}...")
                except Exception as e:
                    print(f"❌ Failed to save chat: {str(e)}")

    return StreamingResponse(stream_and_save(), media_type="text/event-stream")


@router.get("/history")
def get_all_history():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM chats ORDER BY created_at DESC LIMIT 50")
    chats = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return chats


@router.get("/history/{doc_id}")
def get_chat_history(doc_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM chats WHERE doc_id = ? ORDER BY created_at DESC LIMIT 50",
        (doc_id,)
    )
    chats = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return chats


@router.delete("/history")
def clear_history():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM chats")
    conn.commit()
    conn.close()
    return {"message": "Chat history cleared"}


@router.get("/status/ollama")
async def ollama_status():
    ok = await check_ollama()
    return {"online": ok, "message": "Ollama is running" if ok else "Ollama is not running. Start with: ollama serve"}