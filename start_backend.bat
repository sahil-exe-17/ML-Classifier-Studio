@echo off
echo Starting ML Classifier Studio Backend...
cd /d "%~dp0backend"
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
    echo Installing dependencies...
    venv\Scripts\pip install -r requirements.txt
)
echo Launching FastAPI on http://localhost:8000
venv\Scripts\uvicorn main:app --reload --host 0.0.0.0 --port 8000
