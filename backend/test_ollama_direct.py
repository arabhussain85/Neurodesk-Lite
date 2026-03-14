import requests
import json

def test_ollama():
    print("Direct Ollama Test...")
    url = "http://localhost:11434/api/generate"
    payload = {
        "model": "mistral",
        "prompt": "hi",
        "stream": True
    }
    
    try:
        response = requests.post(url, json=payload, stream=True, timeout=30)
        for line in response.iter_lines():
            if line:
                print(f"LINE: {line.decode()}")
                data = json.loads(line)
                if data.get("done"):
                    print("DONE")
                    break
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_ollama()
