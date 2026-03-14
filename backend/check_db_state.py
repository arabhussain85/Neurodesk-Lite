import sqlite3
import os

def check_db():
    db_path = "neurodesk.db"
    if not os.path.exists(db_path):
        print(f"Error: {db_path} not found")
        return

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    print("--- Documents ---")
    cursor.execute("SELECT id, name, chunks, size, created_at FROM documents")
    docs = cursor.fetchall()
    for doc in docs:
        print(dict(doc))
        cursor.execute("SELECT chunk_text FROM embeddings WHERE doc_id = ? LIMIT 1", (doc['id'],))
        chunk = cursor.fetchone()
        if chunk:
            print(f"  Snippet: {chunk['chunk_text'][:100]}...")

    print("\n--- Notes ---")
    cursor.execute("SELECT id, title, content, doc_id, summary FROM notes")
    notes = cursor.fetchall()
    for note in notes:
        print(dict(note))

    print("\n--- Embeddings Count ---")
    cursor.execute("SELECT doc_id, COUNT(*) as count FROM embeddings GROUP BY doc_id")
    counts = cursor.fetchall()
    for row in counts:
        print(dict(row))

    conn.close()

if __name__ == "__main__":
    check_db()
