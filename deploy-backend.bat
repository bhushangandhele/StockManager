@echo off
REM Backend Deployment Helper for Windows
REM Stock Manager Application

echo.
echo ========================================
echo  Stock Manager - Backend Deployment
echo ========================================
echo.

echo Choose your deployment platform:
echo.
echo 1. Render.com (Recommended - Free tier)
echo 2. Railway.app (Free $5 credit)
echo 3. Heroku (Requires credit card)
echo 4. Vercel (Serverless)
echo 5. Deploy to Render now
echo 6. Just commit and push to GitHub
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto render_info
if "%choice%"=="2" goto railway_info
if "%choice%"=="3" goto heroku_info
if "%choice%"=="4" goto vercel_info
if "%choice%"=="5" goto deploy_render
if "%choice%"=="6" goto git_push
goto end

:render_info
echo.
echo === Render.com Deployment ===
echo.
echo Steps:
echo 1. Go to https://render.com
echo 2. Sign up/Login with GitHub
echo 3. New + ^> Web Service
echo 4. Connect your repository
echo 5. Settings:
echo    - Build Command: npm install
echo    - Start Command: node server/index.js
echo    - Add environment variables from .env
echo.
echo Would you like to open Render.com now? (Y/N)
set /p open_render="Your choice: "
if /i "%open_render%"=="Y" start https://render.com
goto end

:railway_info
echo.
echo === Railway.app Deployment ===
echo.
echo Steps:
echo 1. Go to https://railway.app
echo 2. Login with GitHub
echo 3. New Project ^> Deploy from GitHub
echo 4. Select your repository
echo 5. Add environment variables
echo.
echo Would you like to open Railway.app now? (Y/N)
set /p open_railway="Your choice: "
if /i "%open_railway%"=="Y" start https://railway.app
goto end

:heroku_info
echo.
echo === Heroku Deployment ===
echo.
echo Prerequisites:
echo 1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
echo 2. Have a Heroku account
echo.
echo Commands to run:
echo   heroku login
echo   heroku create your-app-name
echo   heroku config:set EMAIL_USER=your-email@gmail.com
echo   heroku config:set EMAIL_PASS=your-app-password
echo   git push heroku main
echo.
goto end

:vercel_info
echo.
echo === Vercel Deployment ===
echo.
echo Steps:
echo 1. Install Vercel CLI: npm install -g vercel
echo 2. Run: vercel
echo 3. Follow the prompts
echo 4. Add environment variables in Vercel dashboard
echo.
echo Note: Vercel is serverless, may require SQLite alternatives
echo.
goto end

:deploy_render
echo.
echo Preparing for Render deployment...
echo.
echo Step 1: Checking Git status...
git status
echo.
echo Step 2: Adding deployment files...
git add render.yaml Procfile railway.json vercel.json BACKEND_DEPLOYMENT.md
echo.
echo Would you like to commit and push now? (Y/N)
set /p do_commit="Your choice: "
if /i "%do_commit%"=="Y" (
    git commit -m "Add backend deployment configurations"
    git push origin main
    echo.
    echo ✓ Pushed to GitHub!
    echo Now go to https://render.com to deploy
    start https://render.com
) else (
    echo Skipped commit and push.
)
goto end

:git_push
echo.
echo Preparing to commit and push...
echo.
git add .
git status
echo.
set /p commit_msg="Enter commit message: "
git commit -m "%commit_msg%"
git push origin main
echo.
echo ✓ Code pushed to GitHub!
echo You can now deploy from your hosting platform.
goto end

:end
echo.
echo ========================================
echo For detailed instructions, see:
echo BACKEND_DEPLOYMENT.md
echo ========================================
echo.
pause
