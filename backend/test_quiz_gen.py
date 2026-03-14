import asyncio
import sys
import os
import json

# Add current dir to path
sys.path.append(os.getcwd())

from services.rag import generate_quiz

async def test_quiz():
    text = """
    React is a JavaScript library for building user interfaces. 
    It is maintained by Meta and a community of individual developers and companies.
    React can be used as a base in the development of single-page, mobile, or server-rendered applications with frameworks like Next.js.
    Documentation is the key to learning React.
    Hooks allow you to use state and other React features without writing a class.
    """
    print("Generating quiz...")
    try:
        quiz = await generate_quiz(text)
        print(json.dumps(quiz, indent=2))
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_quiz())
