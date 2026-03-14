import requests
import json

API_BASE = "http://127.0.0.1:8000/notes"

def test_notes():
    print("Testing Notes API...")
    
    # 1. Create a note
    print("Creating note...")
    note_data = {
        "title": "Test Note from Script",
        "content": "This is some test content.",
        "doc_id": None,
        "auto_summarize": False
    }
    try:
        res = requests.post(API_BASE, json=note_data)
        print(f"POST Response: {res.status_code}")
        print(res.json())
        note_id = res.json()["id"]
    except Exception as e:
        print(f"FAILED POST: {e}")
        return

    # 2. List notes
    print("\nListing notes...")
    try:
        res = requests.get(API_BASE)
        print(f"GET Response: {res.status_code}")
        for n in res.json():
            print(f" - {n['id']}: {n['title']}")
    except Exception as e:
        print(f"FAILED GET: {e}")

    # 3. Update note
    print(f"\nUpdating note {note_id}...")
    update_data = {"content": "Updated content."}
    try:
        res = requests.put(f"{API_BASE}/{note_id}", json=update_data)
        print(f"PUT Response: {res.status_code}")
        print(res.json())
    except Exception as e:
        print(f"FAILED PUT: {e}")

    # 4. Delete note
    print(f"\nDeleting note {note_id}...")
    try:
        res = requests.delete(f"{API_BASE}/{note_id}")
        print(f"DELETE Response: {res.status_code}")
    except Exception as e:
        print(f"FAILED DELETE: {e}")

if __name__ == "__main__":
    test_notes()
