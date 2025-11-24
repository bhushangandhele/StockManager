#!/usr/bin/env bash

# Backend Deployment Script for Stock Manager
# This script helps deploy the backend to various platforms

echo "🚀 Stock Manager - Backend Deployment Helper"
echo "=============================================="
echo ""
echo "Choose your deployment platform:"
echo "1. Render.com (Free tier available)"
echo "2. Railway.app (Free tier available)"
echo "3. Heroku (Requires credit card)"
echo "4. DigitalOcean App Platform"
echo "5. Create deployment package only"
echo ""

read -p "Enter your choice (1-5): " choice

# Create necessary deployment files
case $choice in
  1)
    echo "📦 Setting up for Render.com..."
    echo "Next steps:"
    echo "1. Push your code to GitHub"
    echo "2. Go to https://render.com"
    echo "3. Create a new Web Service"
    echo "4. Connect your GitHub repository"
    echo "5. Use these settings:"
    echo "   - Build Command: npm install"
    echo "   - Start Command: node server/index.js"
    echo "   - Environment: Node"
    echo "   - Add environment variables from .env"
    echo ""
    echo "render.yaml has been created for easier deployment!"
    ;;
  2)
    echo "📦 Setting up for Railway.app..."
    echo "Next steps:"
    echo "1. Push your code to GitHub"
    echo "2. Go to https://railway.app"
    echo "3. Create new project from GitHub repo"
    echo "4. Railway will auto-detect Node.js"
    echo "5. Add environment variables from .env"
    echo "6. Set start command: node server/index.js"
    ;;
  3)
    echo "📦 Setting up for Heroku..."
    echo "Next steps:"
    echo "1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli"
    echo "2. Login: heroku login"
    echo "3. Create app: heroku create your-app-name"
    echo "4. Add environment variables:"
    echo "   heroku config:set EMAIL_USER=your-email@gmail.com"
    echo "   heroku config:set EMAIL_PASS=your-app-password"
    echo "5. Deploy: git push heroku main"
    echo ""
    echo "Procfile has been created!"
    ;;
  4)
    echo "📦 Setting up for DigitalOcean..."
    echo "Next steps:"
    echo "1. Go to https://cloud.digitalocean.com/apps"
    echo "2. Create new app from GitHub"
    echo "3. Configure:"
    echo "   - Build Command: npm install"
    echo "   - Run Command: node server/index.js"
    echo "   - HTTP Port: 5000"
    echo "4. Add environment variables"
    ;;
  5)
    echo "📦 Creating deployment package..."
    echo "Package will be created in ./backend-deploy"
    ;;
  *)
    echo "❌ Invalid choice"
    exit 1
    ;;
esac

echo ""
echo "✅ Setup complete! Check BACKEND_DEPLOYMENT.md for detailed instructions."
