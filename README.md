# 🚀 Quick Start Guide

## Starting the Application (Easy Way)

### **Step 1: Start Backend**
Double-click: **`START_BACKEND.bat`**
- A terminal window will open
- Wait until you see "✓ Server running on port 5000"
- **Keep this window open**

### **Step 2: Start Frontend**
Double-click: **`START_FRONTEND.bat`**
- A new terminal window will open
- Wait until you see "Local: http://localhost:5174/"
- Your browser should open automatically
- **Keep this window open**

### **Step 3: Use the Application**
- If browser doesn't open automatically, go to: **http://localhost:5174**
- Create your store account or login

---

## 📖 Full Documentation
See **USER_GUIDE.md** for complete instructions on:
- Creating invoices
- Managing inventory
- Tracking expenses
- Downloading PDFs
- Viewing database

---

## 🛑 Stopping the Application
- Close both terminal windows (Backend and Frontend)
- Or press `Ctrl+C` in each terminal

---

## 💾 Database Location
Your data is stored in:
```
C:\Bhushan Workspace\Stock Management App\server\database.sqlite
```

**Backup this file regularly!**

---

## 🔍 Viewing Database
While the backend is running, open in browser:
- **Stats**: http://localhost:5000/api/db-stats
- **Users**: http://localhost:5000/api/users

Or use **DB Browser for SQLite**: https://sqlitebrowser.org/

---

## ❓ Troubleshooting

**Port Already in Use?**
- Make sure no other instance is running
- Check Task Manager for `node.exe` processes
- Kill them and try again

**Can't Connect?**
- Make sure BOTH backend and frontend are running
- Check that you see the success messages in both terminals

---

**Need Help?** Check USER_GUIDE.md for detailed instructions.
