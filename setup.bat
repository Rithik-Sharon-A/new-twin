@echo off
echo ========================================
echo   Career Digital Twin - Setup
echo ========================================
echo.

cd /d "%~dp0"

REM Create env.local from example if missing
if not exist "env.local" (
  if exist ".env.example" (
    copy .env.example env.local
    echo Created env.local from .env.example
    echo Edit env.local and add your OPENROUTER_API_KEY
  )
) else (
  echo env.local already exists
)

REM Install dependencies
echo.
echo Installing Python packages...
pip install -r requirements.txt
if errorlevel 1 (
  echo pip install failed
  pause
  exit /b 1
)

echo.
echo ========================================
echo   Setup complete.
echo ========================================
echo   Next steps:
echo   1. Edit env.local and set OPENROUTER_API_KEY
echo   2. Run: start.bat   (FastAPI on http://localhost:5000)
echo   3. Or:  python gradio_app.py   (Gradio UI)
echo ========================================
pause
