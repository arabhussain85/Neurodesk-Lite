import subprocess
import os
import sys
import time

# Paths
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")
PYTHON_311 = r"C:\Users\USER\AppData\Local\Programs\Python\Python311\python.exe"

def run_project():
    print("🚀 Starting NeuroDesk Lite...")
    
    # 1. Start Backend
    print("📡 Launching Backend (uvicorn)...")
    backend_process = subprocess.Popen(
        [PYTHON_311, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"],
        cwd=BACKEND_DIR
    )
    
    # Wait a bit for backend to initialize
    time.sleep(2)
    
    # 2. Start Frontend
    print("🎨 Launching Frontend (Vite)...")
    frontend_process = subprocess.Popen(
        ["npm.cmd", "run", "dev", "--", "--port", "5173"],
        cwd=FRONTEND_DIR
    )
    
    print("\n✅ Both services are running!")
    print(f"👉 Frontend: http://localhost:5173")
    print(f"👉 Backend API: http://127.0.0.1:8000")
    print("\nPress Ctrl+C to stop both services.\n")
    
    try:
        # Keep the script running
        while True:
            time.sleep(1)
            if backend_process.poll() is not None:
                print("❌ Backend stopped unexpectedly.")
                break
            if frontend_process.poll() is not None:
                print("❌ Frontend stopped unexpectedly.")
                break
    except KeyboardInterrupt:
        print("\n🛑 Shutting down services...")
        backend_process.terminate()
        frontend_process.terminate()
        print("👋 Goodbye!")

if __name__ == "__main__":
    run_project()
