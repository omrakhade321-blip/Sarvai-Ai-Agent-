@echo off
echo Starting SARVAI Platform from hackathon folder...
set "LOCAL_TOOLS=%~dp0.tools"
set "ORIGIN_TOOLS=C:\Users\VICTUS\project.antigravity\.tools"

if exist "%LOCAL_TOOLS%\python\python.exe" (
    set "TOOLS=%LOCAL_TOOLS%"
) else (
    set "TOOLS=%ORIGIN_TOOLS%"
)

set "PATH=%TOOLS%\nodejs;%TOOLS%\python;%TOOLS%\python\Scripts;%PATH%"
set "PYTHONPATH=%~dp0backend"

start "SARVAI Backend API" cmd /k "cd /d %~dp0 && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

if exist "%~dp0frontend\node_modules\.bin\vite.cmd" (
    start "SARVAI Frontend Web" cmd /k "cd /d %~dp0frontend && npm run dev"
) else (
    echo Note: frontend\node_modules not in this folder. Serving built website via Backend at http://localhost:8000/
)

echo.
echo SARVAI is launching!
echo Website (Built SPA): http://localhost:8000/
echo Frontend Dev Server: http://localhost:5173/ (if node_modules installed)
echo Backend API Docs:    http://localhost:8000/docs
echo.
start "" "%~dp0index.html"
pause
