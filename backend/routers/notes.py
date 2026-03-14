from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from models.database import get_connection
from services.rag import summarize_text

router = APIRouter(prefix="/notes", tags=["notes"])


class NoteCreate(BaseModel):
    title: str
    content: str
    doc_id: int | None = None
    auto_summarize: bool = False


class NoteUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    doc_id: int | None = None


@router.post("/")
async def create_note(note: NoteCreate):
    if not note.title.strip():
        raise HTTPException(400, "Title cannot be empty")

    summary = None
    if note.auto_summarize and note.content:
        try:
            summary = await summarize_text(note.content)
        except Exception:
            summary = None

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO notes (title, content, doc_id, summary) VALUES (?, ?, ?, ?)",
        (note.title, note.content, note.doc_id, summary)
    )
    note_id = cursor.lastrowid
    conn.commit()

    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    created = dict(cursor.fetchone())
    conn.close()
    return created


@router.get("/")
def list_notes(search: str = None):
    conn = get_connection()
    cursor = conn.cursor()
    if search:
        cursor.execute(
            "SELECT * FROM notes WHERE title LIKE ? OR content LIKE ? ORDER BY updated_at DESC",
            (f"%{search}%", f"%{search}%")
        )
    else:
        cursor.execute("SELECT * FROM notes ORDER BY updated_at DESC")
    notes = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return notes


@router.get("/{note_id}")
def get_note(note_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    note = cursor.fetchone()
    conn.close()
    if not note:
        raise HTTPException(404, "Note not found")
    return dict(note)


@router.put("/{note_id}")
def update_note(note_id: int, note: NoteUpdate):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(404, "Note not found")

    title = note.title if note.title is not None else existing["title"]
    content = note.content if note.content is not None else existing["content"]
    doc_id = note.doc_id if note.doc_id is not None else existing["doc_id"]

    cursor.execute(
        "UPDATE notes SET title=?, content=?, doc_id=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
        (title, content, doc_id, note_id)
    )
    conn.commit()

    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    updated = dict(cursor.fetchone())
    conn.close()
    return updated


@router.delete("/{note_id}")
def delete_note(note_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(404, "Note not found")
    conn.commit()
    conn.close()
    return {"message": "Note deleted"}


@router.post("/{note_id}/summarize")
async def summarize_note_endpoint(note_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    note = cursor.fetchone()
    if not note:
        conn.close()
        raise HTTPException(404, "Note not found")

    try:
        summary = await summarize_text(note["content"])
        cursor.execute("UPDATE notes SET summary = ? WHERE id = ?", (summary, note_id))
        conn.commit()
        conn.close()
        return {"summary": summary}
    except Exception as e:
        conn.close()
        raise HTTPException(500, f"Summarization failed: {str(e)}")