@echo off
echo ========================================
echo   Stock Manager - Starting Backend
echo ========================================
echo.

REM Set Node.js path
set PATH=C:\Program Files\nodejs;%PATH%

cd /d "%~dp0server"
echo Starting backend server...
echo.

node index.js

pause
