import asyncio
import sys
import os

# Add parent dir to path
sys.path.append(os.getcwd())

from services.embeddings import search_similar

async def test_scores():
    print("Testing Similarity Scores for 'hi'...")
    results = await search_similar("hi", top_k=4)
    for i, res in enumerate(results):
        print(f"Result {i+1}: Score={res['score']:.4f}, Text Snippet='{res['chunk_text'][:50]}...'")

if __name__ == "__main__":
    asyncio.run(test_scores())
