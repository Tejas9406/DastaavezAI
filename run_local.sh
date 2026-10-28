#!/usr/bin/env bash
# Dastaavez AI — Local Development & Demonstration Launcher (Linux/macOS)
set -e

echo "=========================================================="
echo "  🏛️  DASTAAVEZ AI — Regulatory Scrutiny Workbench"
echo "  SIH 2026 · Challenge SIH26261 (Local First Engine)"
echo "=========================================================="

echo "[1/3] Initializing SQLite database and seeding demo cases..."
python3 -m backend.app.db.init_db
python3 -m backend.app.db.seed_demo_cases

echo "[2/3] Launching FastAPI Backend on http://localhost:8000..."
python3 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

trap "echo 'Stopping backend...'; kill $BACKEND_PID" EXIT

echo "[3/3] Launching Vite Frontend on http://localhost:5173..."
echo "----------------------------------------------------------"
echo "  🚀 Platform Operational:"
echo "  • Scrutiny Workbench: http://localhost:5173"
echo "  • OpenAPI Docs:       http://localhost:8000/docs"
echo "----------------------------------------------------------"

npm --prefix frontend run dev

