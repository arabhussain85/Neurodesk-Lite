from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from models.database import get_connection
from services.rag import generate_quiz

router = APIRouter(prefix="/quiz", tags=["quiz"])


class QuizResult(BaseModel):
    doc_id: int
    score: int
    total: int


@router.get("/generate/{doc_id}")
async def generate_quiz_for_doc(doc_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    # Get document chunks for quiz generation
    cursor.execute(
        "SELECT chunk_text FROM embeddings WHERE doc_id = ? LIMIT 8",
        (doc_id,)
    )
    chunks = cursor.fetchall()
    conn.close()

    if not chunks:
        raise HTTPException(404, "No content found for this document")

    text = " ".join([c["chunk_text"] for c in chunks])

    try:
        questions = await generate_quiz(text)
        return {"doc_id": doc_id, "questions": questions}
    except Exception as e:
        raise HTTPException(500, str(e))


@router.post("/result")
def save_quiz_result(result: QuizResult):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO quiz_results (doc_id, score, total) VALUES (?, ?, ?)",
        (result.doc_id, result.score, result.total)
    )
    conn.commit()
    conn.close()
    return {"message": "Result saved", "percentage": round((result.score / result.total) * 100)}


@router.get("/results/{doc_id}")
def get_quiz_results(doc_id: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM quiz_results WHERE doc_id = ? ORDER BY created_at DESC",
        (doc_id,)
    )
    results = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return results