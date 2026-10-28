# Dastaavez AI — Local Development & Demonstration Launcher (Windows PowerShell)
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  🏛️  DASTAAVEZ AI — Regulatory Scrutiny Workbench" -ForegroundColor Green
Write-Host "  SIH 2026 · Challenge SIH26261 (Local First Engine)" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Initialize & Seed Database
Write-Host "`n[1/3] Initializing SQLite database and seeding demo cases..." -ForegroundColor Yellow
python -m backend.app.db.init_db
python -m backend.app.db.seed_demo_cases

# 2. Launch Backend (Port 8000)
Write-Host "[2/3] Launching FastAPI Backend on http://localhost:8000..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "python" -ArgumentList "-m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000" -PassThru -NoNewWindow

# 3. Launch Frontend (Port 5173)
Write-Host "[3/3] Launching Vite Frontend on http://localhost:5173..." -ForegroundColor Yellow
Write-Host "`n----------------------------------------------------------" -ForegroundColor Cyan
Write-Host "  🚀 Platform Operational:" -ForegroundColor Green
Write-Host "  • Scrutiny Workbench: http://localhost:5173" -ForegroundColor White
Write-Host "  • OpenAPI Docs:       http://localhost:8000/docs" -ForegroundColor White
Write-Host "----------------------------------------------------------" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to terminate services.`n" -ForegroundColor Gray

try {
    npm --prefix frontend run dev
} finally {
    Write-Host "`nStopping backend process..." -ForegroundColor Yellow
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
}

