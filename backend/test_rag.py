import asyncio
import sys
import os

# Add parent dir to path
sys.path.append(os.getcwd())

from services.rag import generate_answer_stream

async def test_stream():
    print("Testing Stream...")
    async for chunk in generate_answer_stream("hi"):
        print(f"CHUNK: {chunk.strip()}")

if __name__ == "__main__":
    asyncio.run(test_stream())
