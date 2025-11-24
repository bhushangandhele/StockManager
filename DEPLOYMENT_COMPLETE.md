# 🚀 Complete Deployment Guide - Stock Manager

This guide covers deploying both the **frontend** and **backend** of your Stock Manager application.

---

## 📋 Overview

- **Frontend**: React/Vite app → Deploy to GitHub Pages
- **Backend**: Express.js + SQLite → Deploy to Render/Railway/Heroku

---

## Part 1: Frontend Deployment (GitHub Pages) ✅

### Already Configured!

Your frontend is already set up for GitHub Pages deployment.

### Deploy Frontend

**Option A: Automatic (GitHub Actions)**
```bash
git add .
git commit -m "Update application"
git push origin main
```
✓ GitHub Actions will automatically deploy to: `https://bhushangandhele.github.io/StockManager/`

**Option B: Manual**
```bash
npm run deploy
```

---

## Part 2: Backend Deployment 🔧

### Quick Start - Render.com (Recommended)

**Why Render?**
- ✅ Free tier (750 hours/month)
- ✅ Automatic deployments
- ✅ SSL included
- ✅ Persistent disk for SQLite

### Step-by-Step Deployment

#### 1️⃣ Prepare Your Code

```bash
# Ensure all files are committed
git add .
git commit -m "Prepare for backend deployment"
git push origin main
```

#### 2️⃣ Create Render Account

1. Go to [https://render.com](https://render.com)
2. Click "Get Started for Free"
3. Sign up with GitHub

#### 3️⃣ Create Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub account
3. Select your repository: `StockManager`
4. Click "Connect"

#### 4️⃣ Configure Service

Fill in these settings:

| Setting | Value |
|---------|-------|
| **Name** | `stock-manager-backend` |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Root Directory** | (leave empty) |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server/index.js` |

#### 5️⃣ Choose Plan

- Select **Free** plan
- Click "Create Web Service"

#### 6️⃣ Add Environment Variables

While the service is deploying:
1. Click "Environment" tab
2. Add these variables:

```
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
NODE_ENV=production
```

#### 7️⃣ Configure Persistent Disk (IMPORTANT!)

This ensures your SQLite database persists:

1. In your service, click "Disks" (left sidebar)
2. Click "Add Disk"
3. Configure:
   - **Name**: `database-storage`
   - **Mount Path**: `/opt/render/project/src/server`
   - **Size**: `1 GB` (free tier)
4. Click "Create"

#### 8️⃣ Wait for Deployment

- Deployment takes 5-10 minutes
- Watch the logs for progress
- You'll see "✓ Server running on port 10000" when ready

#### 9️⃣ Get Your Backend URL

Your backend will be available at:
```
https://stock-manager-backend.onrender.com
```

Copy this URL - you'll need it for the frontend!

---

## Part 3: Connect Frontend to Backend 🔗

### Update Frontend Configuration

You have two options:

#### Option A: Create API Configuration File

1. Create `src/config/api.ts`:
```typescript
export const API_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV 
    ? 'http://localhost:5000' 
    : 'https://stock-manager-backend.onrender.com');
```

2. Update all API calls to use `API_URL`:
```typescript
import { API_URL } from '@/config/api';

// Example usage
const response = await fetch(`${API_URL}/api/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password })
});
```

#### Option B: Environment Variables

1. Create `.env` in your root:
```env
VITE_API_URL=https://stock-manager-backend.onrender.com
```

2. Update your stores to use:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

3. Commit and deploy:
```bash
git add .
git commit -m "Connect frontend to deployed backend"
git push origin main
```

---

## Part 4: Testing Your Deployment ✅

### Test Backend

1. **Health Check**
   ```bash
   curl https://stock-manager-backend.onrender.com/health
   ```
   Should return:
   ```json
   {
     "status": "healthy",
     "uptime": 123.45,
     "timestamp": "2025-11-24T..."
   }
   ```

2. **Database Stats**
   ```bash
   curl https://stock-manager-backend.onrender.com/api/db-stats
   ```

### Test Frontend

1. Open `https://bhushangandhele.github.io/StockManager/`
2. Try to register a new account
3. Check if OTP email is sent
4. Login and create an invoice
5. Verify data persists after refresh

---

## Part 5: Maintenance & Monitoring 📊

### View Logs

**Render Dashboard**:
1. Go to your service
2. Click "Logs" tab
3. View real-time logs

### Check Database

**Download Database Backup**:
```bash
# Using Render Shell
render ssh
cp /opt/render/project/src/server/database.sqlite /tmp/backup.sqlite
```

### Monitor Usage

**Free Tier Limits** (Render):
- 750 hours/month (enough for 24/7 if only 1 service)
- Spins down after 15 min of inactivity
- Cold start: 30-60 seconds

**Upgrade When**:
- Need 24/7 uptime without cold starts
- Traffic exceeds free tier
- Need more disk space

---

## Part 6: Troubleshooting 🔧

### Issue: Backend not responding

**Check**:
1. Render service status (green = healthy)
2. View logs for errors
3. Ensure environment variables are set
4. Check disk is mounted

### Issue: Database not persisting

**Solution**:
- Verify persistent disk is configured
- Check mount path: `/opt/render/project/src/server`
- Ensure disk is attached to service

### Issue: CORS errors

**Solution**: Update `server/index.js`:
```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://bhushangandhele.github.io'
  ],
  credentials: true
}));
```

### Issue: Email not sending

**Check**:
1. EMAIL_USER and EMAIL_PASS are set correctly
2. Using Gmail App Password (not regular password)
3. Check logs for specific errors

### Issue: Cold starts (slow first request)

**This is normal** for free tier:
- Service sleeps after 15 min inactivity
- First request wakes it up (30-60s)
- Subsequent requests are fast

**Solutions**:
- Upgrade to paid plan ($7/month) for always-on
- Use a cron job to ping every 10 minutes
- Accept the trade-off for free hosting

---

## Part 7: Alternative Platforms 🌐

### Railway.app

**Pros**: Simple, $5 free credit monthly
**Steps**: See `BACKEND_DEPLOYMENT.md` section 2

### Heroku

**Pros**: Feature-rich, well-documented
**Cons**: Requires credit card verification
**Steps**: See `BACKEND_DEPLOYMENT.md` section 3

### Vercel

**Pros**: Great for frontend, serverless
**Cons**: May need to adapt SQLite usage
**Steps**: See `BACKEND_DEPLOYMENT.md` section 5

---

## 📝 Deployment Checklist

### Backend (Render)
- [ ] Code pushed to GitHub
- [ ] Render account created
- [ ] Web Service created
- [ ] Environment variables set
- [ ] Persistent disk configured
- [ ] Service deployed and healthy
- [ ] Backend URL copied

### Frontend (GitHub Pages)
- [ ] Backend URL configured in code
- [ ] Changes committed
- [ ] Pushed to GitHub
- [ ] GitHub Actions deployment successful
- [ ] Site accessible at GitHub Pages URL

### Integration
- [ ] Frontend can connect to backend
- [ ] Registration works
- [ ] OTP emails are sent
- [ ] Login works
- [ ] Data persists after page refresh
- [ ] Invoices can be created
- [ ] PDF generation works

---

## 🎉 Success!

If all checkboxes are ✅, congratulations! Your Stock Manager is fully deployed!

**Your Live URLs**:
- Frontend: `https://bhushangandhele.github.io/StockManager/`
- Backend: `https://stock-manager-backend.onrender.com`

---

## 📚 Additional Resources

- **Full Backend Guide**: `BACKEND_DEPLOYMENT.md`
- **Email Setup**: `EMAIL_SETUP_GUIDE.md`
- **User Guide**: `USER_GUIDE.md`

---

## 🆘 Need Help?

### Quick Deployment (Windows)
```bash
# Run the deployment helper
deploy-backend.bat
```

### Check Backend Logs
```bash
npm run server
```

### Backup Database
```bash
npm run db:backup
```

---

**Last Updated**: November 2025  
**Version**: 1.0.0
