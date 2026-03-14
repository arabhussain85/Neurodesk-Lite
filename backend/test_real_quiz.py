import asyncio
import sys
import os
import json
import httpx

API_BASE = "http://127.0.0.1:8000/quiz/generate/1"

async def test_real_quiz():
    print(f"Requesting quiz for Document 1 from {API_BASE}...")
    try:
        async with httpx.AsyncClient(timeout=None) as client:
            res = await client.get(API_BASE)
            print(f"Status: {res.status_code}")
            if res.status_code == 200:
                data = res.json()
                print(f"Questions generated: {len(data['questions'])}")
                print(json.dumps(data['questions'], indent=2))
            else:
                print(f"Error: {res.text}")
    except Exception as e:
        print(f"Request FAILED: {e}")

if __name__ == "__main__":
    asyncio.run(test_real_quiz())
