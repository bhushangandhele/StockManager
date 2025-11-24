# Backend Deployment Guide

This guide will help you deploy the Stock Manager backend to various cloud platforms.

## 📋 Pre-Deployment Checklist

Before deploying, ensure:
- [ ] Your code is committed to a Git repository (GitHub recommended)
- [ ] You have your email credentials ready (for OTP functionality)
- [ ] You've tested the backend locally (`node server/index.js`)

---

## 🚀 Deployment Options

### Option 1: Render.com (Recommended - Free Tier Available)

**Why Render?**
- Free tier with 750 hours/month
- Automatic deployments from GitHub
- Built-in SSL certificates
- Easy environment variable management
- Persistent disk for SQLite database

**Steps:**

1. **Prepare Your Repository**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Deploy to Render**
   - Go to [https://render.com](https://render.com)
   - Sign up/Login with GitHub
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure the service:
     - **Name**: `stock-manager-backend`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `node server/index.js`
     - **Plan**: `Free`

3. **Add Environment Variables**
   In the Render dashboard, add:
   - `NODE_ENV` = `production`
   - `EMAIL_USER` = `your-email@gmail.com`
   - `EMAIL_PASS` = `your-app-password`
   - `PORT` = `5000` (Render will override this automatically)

4. **Configure Persistent Disk (Important for SQLite)**
   - In your service settings, go to "Disks"
   - Click "Add Disk"
   - Mount path: `/opt/render/project/src/server`
   - Size: 1GB (free tier)
   - This ensures your database persists across deployments

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Your backend will be available at: `https://stock-manager-backend.onrender.com`

6. **Update Frontend**
   Update your frontend's API URL to point to your Render backend.

---

### Option 2: Railway.app (Easy & Fast)

**Why Railway?**
- $5 free credit monthly
- Extremely simple setup
- Auto-detects Node.js projects
- Good for SQLite databases

**Steps:**

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for Railway deployment"
   git push origin main
   ```

2. **Deploy to Railway**
   - Go to [https://railway.app](https://railway.app)
   - Login with GitHub
   - "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway auto-detects Node.js and uses `railway.json` config

3. **Add Environment Variables**
   - Click on your service
   - Go to "Variables" tab
   - Add:
     - `EMAIL_USER`
     - `EMAIL_PASS`
     - `NODE_ENV=production`

4. **Get Your URL**
   - Go to "Settings" tab
   - Click "Generate Domain"
   - Your backend URL: `https://your-app.railway.app`

---

### Option 3: Heroku (Requires Credit Card Verification)

**Steps:**

1. **Install Heroku CLI**
   ```bash
   # Windows (using chocolatey)
   choco install heroku-cli
   
   # Or download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login and Create App**
   ```bash
   heroku login
   heroku create stock-manager-backend-unique-name
   ```

3. **Add Buildpack**
   ```bash
   heroku buildpacks:set heroku/nodejs
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set EMAIL_USER=your-email@gmail.com
   heroku config:set EMAIL_PASS=your-app-password
   heroku config:set NODE_ENV=production
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **View Logs**
   ```bash
   heroku logs --tail
   ```

Your backend will be at: `https://stock-manager-backend-unique-name.herokuapp.com`

---

### Option 4: DigitalOcean App Platform

**Steps:**

1. **Create App**
   - Go to [https://cloud.digitalocean.com/apps](https://cloud.digitalocean.com/apps)
   - "Create App" → Select your GitHub repository
   - Choose the branch

2. **Configure**
   - **Resource Type**: Web Service
   - **Build Command**: `npm install`
   - **Run Command**: `node server/index.js`
   - **HTTP Port**: `5000`

3. **Add Environment Variables**
   - `EMAIL_USER`
   - `EMAIL_PASS`
   - `NODE_ENV=production`

4. **Choose Plan**
   - Basic plan: $5/month (no free tier)

---

### Option 5: Vercel (Alternative - Serverless)

**Note**: Vercel works best with serverless functions. You'll need to adapt the backend.

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Create `vercel.json`** (already configured in the repo)

3. **Deploy**
   ```bash
   vercel --prod
   ```

---

## 🔧 Post-Deployment Steps

### 1. Update Frontend Configuration

After deploying the backend, update your frontend to use the deployed backend URL:

**Option A**: Environment Variables (Recommended)
Create `.env` in your frontend root:
```env
VITE_API_URL=https://your-backend-url.com
```

Update your API calls to use:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

**Option B**: Direct Configuration
Update the API URL in your frontend code (e.g., in stores or API utilities).

### 2. Test Your Deployment

Test these endpoints:
```bash
# Health check (if you add one)
curl https://your-backend-url.com/

# Test login
curl -X POST https://your-backend-url.com/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'
```

### 3. Enable CORS

Make sure your backend allows requests from your frontend domain. Update `server/index.js`:

```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://bhushangandhele.github.io',
    'https://your-custom-domain.com'
  ]
}));
```

### 4. Set Up Monitoring

Most platforms provide:
- **Logs**: View application logs
- **Metrics**: CPU, Memory, Response times
- **Alerts**: Get notified of issues

---

## 🗄️ Database Considerations

### SQLite in Production

**Pros:**
- Simple, no separate database server needed
- Works well for small to medium traffic
- Fast for read-heavy operations

**Cons:**
- Single file, can be limiting for high concurrency
- Requires persistent disk storage

**Recommendations:**
1. **Enable Persistent Disk** (Render, Railway)
2. **Regular Backups**: Set up automated backups of `database.sqlite`
3. **Consider Migration**: For high traffic, migrate to PostgreSQL or MongoDB

### Backup Strategy

**For Render:**
```bash
# Download database backup
render ssh
cp /opt/render/project/src/server/database.sqlite /tmp/
# Download via SFTP
```

**General Backup Script** (add to package.json):
```json
"scripts": {
  "backup": "cp server/database.sqlite server/database.backup.sqlite"
}
```

---

## 🔒 Security Best Practices

1. **Environment Variables**
   - Never commit `.env` to Git
   - Use platform-specific environment variable management
   - Rotate email passwords periodically

2. **HTTPS**
   - All platforms provide free SSL
   - Ensure HTTPS is enforced

3. **Rate Limiting**
   - Add to prevent abuse:
   ```bash
   npm install express-rate-limit
   ```
   
   ```javascript
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   
   app.use('/api/', limiter);
   ```

4. **JWT Authentication** (Future Enhancement)
   - Consider adding JWT tokens instead of storing user IDs in localStorage

---

## 🐛 Troubleshooting

### Issue: Database not persisting
**Solution**: Ensure persistent disk is mounted (Render) or use a database service.

### Issue: Email not sending
**Solutions**:
- Verify EMAIL_USER and EMAIL_PASS are set correctly
- Check Gmail App Password is valid
- Review application logs for specific error messages

### Issue: CORS errors
**Solution**: Update CORS configuration to include your frontend domain.

### Issue: Port already in use
**Solution**: Most platforms set PORT automatically. Use:
```javascript
const PORT = process.env.PORT || 5000;
```

### Issue: Build failures
**Solutions**:
- Ensure `package.json` has all dependencies
- Check Node.js version compatibility
- Review build logs for specific errors

---

## 📊 Monitoring & Maintenance

### Check Application Health

Add a health check endpoint to `server/index.js`:

```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

### View Logs

**Render**: Dashboard → Logs tab
**Railway**: Project → Logs
**Heroku**: `heroku logs --tail`

---

## 🎯 Recommended Deployment Path

For beginners and free hosting:
1. **Start with Render.com** (easiest, generous free tier)
2. Configure persistent disk for SQLite
3. Monitor usage and upgrade if needed

For production with traffic:
1. **Use Railway or DigitalOcean**
2. Set up automated backups
3. Consider migrating to PostgreSQL
4. Implement caching and CDN

---

## 📞 Need Help?

If you encounter issues:
1. Check the platform-specific documentation
2. Review application logs
3. Test endpoints using Postman or curl
4. Check environment variables are set correctly

---

## ✅ Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Platform account created
- [ ] Web service configured
- [ ] Environment variables set
- [ ] Persistent disk configured (for SQLite)
- [ ] Deployment successful
- [ ] Health check endpoint working
- [ ] Frontend updated with backend URL
- [ ] CORS configured correctly
- [ ] Email functionality tested
- [ ] Database persisting data
- [ ] Backup strategy in place

---

**Last Updated**: November 2025
**For**: Stock Manager Application v1.0
