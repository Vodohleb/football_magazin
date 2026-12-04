@echo off
cd /d "%~dp0backend"
if not exist ".venv" (
  echo Creating virtual environment...
  python -m venv .venv
  .venv\Scripts\python.exe -m pip install -r requirements.txt
)
echo Seeding database...
.venv\Scripts\python.exe -m app.seed
echo Starting backend on http://localhost:8000
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
