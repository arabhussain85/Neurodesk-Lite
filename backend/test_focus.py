import asyncio
import sys
import os
import json

# Add parent dir to path
sys.path.append(os.getcwd())

from services.rag import generate_answer_stream

async def test_focus():
    print("Testing Focus Retrieval (Doc 1)...")
    found_sources = False
    tokens_received = False
    
    async for chunk in generate_answer_stream("What is this document about?", doc_id=1):
        data = json.loads(chunk.strip())
        if data["type"] == "sources":
            print(f"SOURCES: {len(data['data'])} found")
            found_sources = len(data["data"]) > 0
        elif data["type"] == "token":
            print(data["data"], end="", flush=True)
            tokens_received = True
            
    print("\n--- Summary ---")
    print(f"Sources Found: {found_sources}")
    print(f"Tokens Received: {tokens_received}")

if __name__ == "__main__":
    asyncio.run(test_focus())
