# 🔌 Port Configuration Guide

## Current Port Setup

### Backend Server
- **Port**: `5000`
- **URL**: `http://localhost:5000`
- **File**: `server/index.js` (line 17)
- **Start**: Run `START_BACKEND.bat`

### Frontend Application
- **Port**: `5173` (Vite default)
- **URL**: `http://localhost:5173`
- **File**: `vite.config.ts`
- **Start**: Run `START_FRONTEND.bat`

---

## Port Summary

| Service | Port | URL | Configuration File |
|---------|------|-----|-------------------|
| **Backend API** | 5000 | http://localhost:5000 | `server/index.js` |
| **Frontend App** | 5173 | http://localhost:5173 | `vite.config.ts` |

---

## API Endpoints

All API calls from frontend use: `http://localhost:5000/api`

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/send-otp` - Send login OTP
- `POST /api/verify-otp` - Verify login OTP
- `POST /api/send-registration-otp` - Send registration OTP
- `POST /api/verify-registration-otp` - Verify registration OTP

### Data Management
- `GET /api/items/:userId` - Get user items
- `POST /api/items` - Create/update item
- `DELETE /api/items/:id` - Delete item
- `GET /api/invoices/:userId` - Get user invoices
- `POST /api/invoices` - Create/update invoice
- `DELETE /api/invoices/:id` - Delete invoice
- `GET /api/customers/:userId` - Get user customers
- `POST /api/customers` - Create/update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/expenses/:userId` - Get user expenses
- `POST /api/expenses` - Create/update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/purchases/:userId` - Get user purchases
- `POST /api/purchases` - Create/update purchase
- `DELETE /api/purchases/:id` - Delete purchase

### Settings
- `GET /api/settings/:userId` - Get user settings
- `POST /api/settings/:userId` - Save user settings

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `PUT /api/admin/users/:id` - Update user (admin only)

### Stats
- `GET /api/db-stats` - Get database statistics

---

## Troubleshooting Port Issues

### Issue: Port Already in Use

#### Backend (Port 5000)
If you see: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution 1: Kill the process using port 5000**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Solution 2: Change backend port**
Edit `server/index.js` line 17:
```javascript
const PORT = 5001; // Change to any available port
```

Then update all frontend API calls to use the new port.

#### Frontend (Port 5173)
If you see: `Port 5173 is in use, trying another one...`

Vite will automatically try the next available port (5174, 5175, etc.)

**To force a specific port:**
Edit `vite.config.ts`:
```typescript
server: {
  port: 5173,
  strictPort: true, // Fail if port is in use
}
```

---

## Changing Ports

### Change Backend Port

1. **Edit `server/index.js`** (line 17):
```javascript
const PORT = 5001; // Your new port
```

2. **Update all frontend API calls**:
   - Search for `localhost:5000` in `src/` folder
   - Replace with `localhost:5001` (or your new port)

Files to update:
- `src/store/useItemsStore.ts`
- `src/store/useInvoicesStore.ts`
- `src/store/useCustomersStore.ts`
- `src/store/useExpensesStore.ts`
- `src/store/usePurchasesStore.ts`
- `src/pages/LoginPage.tsx`
- `src/pages/OTPLoginPage.tsx`
- `src/pages/RegisterPage.tsx`
- `src/pages/SettingsPage.tsx`
- `src/pages/AdminPage.tsx`

### Change Frontend Port

**Edit `vite.config.ts`**:
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Your new port
    strictPort: false,
    host: true,
    open: true
  }
})
```

---

## Port Verification

### Check if Backend is Running
```powershell
# Method 1: Check process
netstat -ano | findstr :5000

# Method 2: Test API
curl http://localhost:5000/api/db-stats
```

### Check if Frontend is Running
```powershell
# Method 1: Check process
netstat -ano | findstr :5173

# Method 2: Open in browser
start http://localhost:5173
```

---

## Common Port Conflicts

### Port 5000
- **Windows**: May be used by Windows services
- **Solution**: Use port 5001 or 3001 for backend

### Port 5173
- **Vite**: Default port for Vite dev server
- **Solution**: Vite auto-increments if busy (5174, 5175, etc.)

### Port 3000
- **React**: Common React development port
- **Other apps**: Many dev servers use 3000
- **Solution**: Use 5173 (Vite default) or 3001

---

## Network Configuration

### CORS (Cross-Origin Resource Sharing)

Backend is configured to accept requests from any origin:

**File**: `server/index.js` (line 19)
```javascript
app.use(cors());
```

For production, restrict to specific origins:
```javascript
app.use(cors({
  origin: 'http://yourdomain.com',
  credentials: true
}));
```

---

## Production Deployment

### Backend
- Use environment variable for port:
```javascript
const PORT = process.env.PORT || 5000;
```

### Frontend
- Build for production:
```bash
npm run build
```
- Serve static files from `dist/` folder
- Configure reverse proxy (nginx, Apache)

### Recommended Setup
```
Frontend: https://yourdomain.com (port 80/443)
Backend: https://api.yourdomain.com (port 80/443)
```

---

## Quick Reference

### Start Application
1. **Backend**: Double-click `START_BACKEND.bat`
   - Runs on: http://localhost:5000
   - Check console for: "✓ Server running on port 5000"

2. **Frontend**: Double-click `START_FRONTEND.bat`
   - Runs on: http://localhost:5173
   - Browser opens automatically

### Access Points
- **Main App**: http://localhost:5173
- **Admin Login**: http://localhost:5173/login
- **OTP Login**: http://localhost:5173/otp-login
- **Register**: http://localhost:5173/register
- **API Stats**: http://localhost:5000/api/db-stats

---

## Firewall Configuration

If you have firewall issues:

### Windows Firewall
```powershell
# Allow Node.js
netsh advfirewall firewall add rule name="Node.js" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes

# Allow specific ports
netsh advfirewall firewall add rule name="Backend Port 5000" dir=in action=allow protocol=TCP localport=5000
netsh advfirewall firewall add rule name="Frontend Port 5173" dir=in action=allow protocol=TCP localport=5173
```

---

## Summary

✅ **Backend**: Port 5000 (http://localhost:5000)  
✅ **Frontend**: Port 5173 (http://localhost:5173)  
✅ **All API calls**: Use http://localhost:5000/api  
✅ **CORS**: Enabled for all origins  
✅ **Auto-open**: Frontend opens browser automatically  

**Everything is properly configured!** 🎉

---

**Last Updated**: November 23, 2025  
**Backend Port**: 5000  
**Frontend Port**: 5173  
**Status**: ✅ Configured and Working
