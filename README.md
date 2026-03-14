# 🧠 NeuroDesk Lite
### Premium Offline AI Productivity Engine

NeuroDesk Lite is a state-of-the-art, fully offline AI productivity workspace designed for professionals and students who demand privacy and performance. Powered by **Ollama**, it provides document-aware intelligence, interactive training, and seamless note-taking—all without your data ever leaving your machine.

---

## ✨ Key Features

- **🌐 Neural Chat (RAG)**: Advanced Retrieval-Augmented Generation that understands your local document corpus. Focused query mode allows for deep dives into specific files.
- **📄 Smart Document Management**: Support for PDF, DOCX, TXT, and Markdown. Automatic chunking and FAISS-powered vector indexing.
- **📝 AI Note Engine**: Personal notebook with one-click AI summarization to distill long ideas into actionable points.
- **🎯 Quiz Hub**: Automatically generate interactive multiple-choice training modules from your uploaded knowledge base.
- **💎 Glassmorphism UI**: A stunning, high-performance frontend built with React, Vite, and Framer Motion.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Framer Motion, Lucide Icons, Tailwind-inspired Vanilla CSS.
- **Backend**: FastAPI (Python 3.11+), Uvicorn, SQLite3.
- **AI/LLM**: Ollama (Mistral 7B, Nomic-Embed-Text).
- **Vector Search**: FAISS (Facebook AI Similarity Search).

---

## 🚀 Quick Start

### Prerequisites
1. **Python 3.11+** installed.
2. **Node.js 18+** installed.
3. [**Ollama**](https://ollama.com/) installed and running.
    ```bash
    ollama pull mistral
    ollama pull nomic-embed-text
    ```

### Installation & Run

1. Clone the repository and navigate to the project root.
2. Install dependencies:
   ```bash
   # Backend
   cd backend
   pip install -r requirements.txt
   
   # Frontend
   cd ../frontend
   npm install
   ```
3. Run the entire stack with one command:
   ```bash
   cd ..
   python run_all.py
   ```

---

## ⚡ Performance Tuning (For Low RAM)
If you are running on a system with 8GB RAM or less (e.g., ~1GB free), follow these tips for a faster experience:

1. **Use Smaller Models**: Replace `mistral` with faster, compact models:
   ```bash
   ollama pull phi3:mini
   # Update services/rag.py: LLM_MODEL = "phi3:mini"
   ```
2. **Context Limits**: The system is optimized to send only the most relevant chunks (top 8-10) to the model. Avoid uploading massive documents (>50MB) for the best responsiveness.
3. **GPU Acceleration**: Ensure Ollama is configured to use your GPU. Check `ollama run mistral` logs to see if "GPU" or "CPU" is listed for the runner.

---

## 📁 Architecture Overview

```mermaid
graph TD
    User((User)) --> FE[React Frontend]
    FE --> BE[FastAPI Backend]
    BE --> DB[(SQLite / FAISS)]
    BE --> Ollama[Local Ollama Instance]
    Ollama --> LLM[Mistral 7B]
    Ollama --> EMB[Nomic-Embed-Text]
```

---

## 🔒 Privacy First
NeuroDesk Lite is designed for 100% local operation.
- **No telemetry**.
- **No cloud dependencies**.
- **No data harvesting**.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
