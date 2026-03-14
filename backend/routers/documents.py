import os
import aiofiles
from fastapi import APIRouter, UploadFile, File, HTTPException
from models.database import get_connection
from services.parser import parse_document, chunk_text
from services.embeddings import add_chunks_to_index, remove_doc_from_index

router = APIRouter(prefix="/documents", tags=["documents"])

UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
ALLOWED_TYPES = {"pdf", "txt", "md", "docx"}


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    # Validate file type
    ext = file.filename.split(".")[-1].lower()
    if ext not in ALLOWED_TYPES:
        raise HTTPException(400, f"File type .{ext} not supported. Use: PDF, TXT, MD, DOCX")

    # Save file
    file_path = os.path.join(UPLOADS_DIR, file.filename)
    content = await file.read()
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    file_size = len(content)

    # Parse text
    try:
        text = parse_document(file_path, ext)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(500, f"Failed to parse document: {str(e)}")

    # Chunk text
    chunks = chunk_text(text)

    # Save to DB
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO documents (name, type, path, chunks, size) VALUES (?, ?, ?, ?, ?)",
            (file.filename, ext, file_path, len(chunks), file_size)
        )
        doc_id = cursor.lastrowid

        for i, chunk in enumerate(chunks):
            cursor.execute(
                "INSERT INTO embeddings (doc_id, chunk_text, chunk_index) VALUES (?, ?, ?)",
                (doc_id, chunk, i)
            )

        conn.commit()
    except Exception as e:
        conn.rollback()
        conn.close()
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(500, f"Database error: {str(e)}")

    # Add to FAISS index
    try:
        print(f"ℹ️ Indexing document {doc_id} ({len(chunks)} chunks)...")
        await add_chunks_to_index(doc_id, chunks)
        print(f"✅ Document {doc_id} indexed successfully.")
    except Exception as e:
        print(f"❌ Embedding failed for doc {doc_id}: {repr(e)}")
        # If indexing fails, delete the document from DB and filesystem
        cursor.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
        cursor.execute("DELETE FROM embeddings WHERE doc_id = ?", (doc_id,))
        conn.commit()
        conn.close()
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(500, f"Embedding failed. Is Ollama running? Error: {repr(e)}")

    conn.close()

    return {
        "id": doc_id,
        "name": file.filename,
        "type": ext,
        "chunks": len(chunks),
        "size": file_size,
        "message": "Document uploaded and indexed successfully"
    }


@router.get("/")
def list_documents():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents ORDER BY created_at DESC")
    docs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return docs


@router.get("/{doc_id}")
def get_document(doc_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents WHERE id = ?", (doc_id,))
    doc = cursor.fetchone()
    conn.close()
    if not doc:
        raise HTTPException(404, "Document not found")
    return dict(doc)


@router.delete("/{doc_id}")
def delete_document(doc_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents WHERE id = ?", (doc_id,))
    doc = cursor.fetchone()
    if not doc:
        conn.close()
        raise HTTPException(404, "Document not found")

    # Delete file
    if os.path.exists(doc["path"]):
        os.remove(doc["path"])

    cursor.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
    conn.commit()
    conn.close()

    # Remove from FAISS
    remove_doc_from_index(doc_id)

    return {"message": "Document deleted successfully"}