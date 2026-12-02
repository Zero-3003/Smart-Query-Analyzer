@echo off
title Smart Query Optimizer Launcher
echo ==============================================================
echo        SMART QUERY OPTIMIZER - DUAL ENGINE LAUNCHER
echo ==============================================================
echo.
echo [1/3] Starting Backend API Server (FastAPI on Port 8000)...
start "SmartQuery Optimizer - Backend" cmd /k "cd /d %~dp0backend && .\venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload"

timeout /t 2 /nobreak >nul

echo [2/3] Starting Frontend Dev Server (Vite on Port 5173)...
start "SmartQuery Optimizer - Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo [3/3] Opening Browser at http://localhost:5173...
start http://localhost:5173

echo.
echo ==============================================================
echo   Services are running!
echo   - Frontend: http://localhost:5173
echo   - Backend API Docs: http://localhost:8000/docs
echo ==============================================================
echo.
pause
