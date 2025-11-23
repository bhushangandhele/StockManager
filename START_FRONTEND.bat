@echo off
echo ========================================
echo   Stock Manager - Starting Frontend
echo ========================================
echo.

REM Set Node.js path
set PATH=C:\Program Files\nodejs;%PATH%

cd /d "%~dp0"
echo Starting frontend application...
echo.
echo The app will open at: http://localhost:5173 (or next available port)
echo.
echo Please wait while the application starts...
echo.

"C:\Program Files\nodejs\npm.cmd" run dev

pause
