@echo off
title Smart Query Optimizer Setup
echo ==============================================================
echo        SMART QUERY OPTIMIZER - INSTALLATION SETUP
echo ==============================================================
echo.
echo [1/2] Installing Backend Python Dependencies...
cd /d %~dp0backend
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)
call .\venv\Scripts\activate.bat
pip install -r requirements.txt
echo Backend dependencies installed successfully!
echo.

echo [2/2] Installing Frontend Node Dependencies...
cd /d %~dp0frontend
call npm install
echo Frontend dependencies installed successfully!
echo.

echo ==============================================================
echo   Setup Complete! You can now run 'start-all.bat'.
echo ==============================================================
pause
