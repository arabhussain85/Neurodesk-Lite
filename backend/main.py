from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from models.database import init_db
from routers import documents, chat, notes, quiz

app = FastAPI(
    title="NeuroDesk Lite",
    description="Offline AI Productivity Engine",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(notes.router)
app.include_router(quiz.router)

# Ensure uploads directory exists
os.makedirs("uploads", exist_ok=True)


@app.on_event("startup")
async def startup():
    init_db()
    print("✅ NeuroDesk database initialized")
    print("✅ NeuroDesk API running at http://localhost:8000")
    print("📖 API docs at http://localhost:8000/docs")


@app.get("/")
def root():
    return {
        "app": "NeuroDesk Lite",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
async def health():
    from services.rag import check_ollama
    ollama = await check_ollama()
    return {
        "status": "healthy",
        "ollama": ollama,
        "message": "NeuroDesk is running" + ("" if ollama else " (Ollama offline — start with: ollama serve)")
    }


@app.get("/stats")
def stats():
    from models.database import get_connection
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) as count FROM documents")
    doc_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM chats")
    chat_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM notes")
    note_count = cursor.fetchone()["count"]

    cursor.execute("SELECT SUM(size) as total FROM documents")
    total_size = cursor.fetchone()["total"] or 0

    cursor.execute("SELECT * FROM documents ORDER BY created_at DESC LIMIT 5")
    recent_docs = [dict(row) for row in cursor.fetchall()]

    cursor.execute("SELECT * FROM chats ORDER BY created_at DESC LIMIT 5")
    recent_chats = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "documents": doc_count,
        "chats": chat_count,
        "notes": note_count,
        "storage_bytes": total_size,
        "storage_mb": round(total_size / (1024 * 1024), 2),
        "recent_documents": recent_docs,
        "recent_chats": recent_chats
    }