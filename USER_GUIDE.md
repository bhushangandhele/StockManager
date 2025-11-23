# 📘 Stock Manager Application - User Guide

## 🎯 Overview
Stock Manager is a complete inventory and billing application for managing your store. It includes features for tracking items, customers, sales invoices, purchases, and expenses.

---

## 🚀 Getting Started

### **System Requirements**
- Windows 10/11
- Node.js (already installed)
- Modern web browser (Chrome, Edge, Firefox)

### **Quick Start**

1. **Start the Backend Server**
   ```powershell
   cd "C:\Bhushan Workspace\Stock Management App\server"
   node index.js
   ```
   ✅ You should see: "Server running on port 5000"

2. **Start the Frontend Application**
   Open a NEW terminal window:
   ```powershell
   cd "C:\Bhushan Workspace\Stock Management App"
   npm run dev
   ```
   ✅ You should see: "Local: http://localhost:5174/"

3. **Open the Application**
   - Open your browser
   - Go to: **http://localhost:5174**

---

## 👤 First Time Setup

### **Create Your Store Account**

1. Click **"Create Store"** on the login page
2. Fill in the form:
   - **Store Name**: Your shop name (e.g., "ABC Electronics")
   - **Username**: Your login username
   - **Password**: Your secure password
3. Click **"Create Store"**
4. You'll be redirected to the login page

### **Login**

1. Enter your username and password
2. Click **"Sign In"**
3. You'll see the Dashboard with your store name displayed

---

## 📋 Features & How to Use

### **1. Dashboard** 📊
- **Location**: Home page after login
- **Shows**:
  - Today's total sales
  - Total receivables from customers
  - Low stock items count

### **2. Items Management** 📦

**Add New Item:**
1. Go to **Items** from sidebar
2. Click **"Add New Item"**
3. Fill in:
   - Item Name
   - SKU (optional)
   - Purchase Price
   - Sale Price
   - Current Stock
   - Low Stock Alert Level
   - Tax Rate
4. Click **"Save"**

**Edit/Delete Item:**
- Click the **Edit** (pencil) icon to modify
- Click the **Delete** (trash) icon to remove

**Search Items:**
- Use the search box at the top to find items by name or SKU

### **3. Customers** 👥

**Add Customer:**
1. Go to **Customers** from sidebar
2. Click **"Add New Customer"**
3. Fill in customer details
4. Click **"Save"**

**Manage Customers:**
- View all customers in a list
- Edit or delete as needed
- Track customer balances

### **4. Create Invoice (Sales)** 🧾

**Generate a Sales Invoice:**
1. Go to **Invoices** → Click **"Create New Invoice"**
2. Select customer (or leave blank for walk-in)
3. Click **"Add Item"** to add products
4. For each item:
   - Select the item from dropdown
   - Enter quantity
   - Price and tax are auto-filled
5. Review the totals (Subtotal, Tax, Grand Total)
6. Click **"Save Invoice"**

**Download Invoice PDF:**
1. Go to **Invoices**
2. Find your invoice in the list
3. Click the **Download** icon (⬇)
4. PDF will be saved to your Downloads folder

### **5. Purchases** 🛒

**Record a Purchase:**
1. Go to **Purchases** → Click **"New Purchase"**
2. Enter supplier name
3. Select date
4. Add items purchased
5. Click **"Save Purchase"**

**Note**: Stock levels automatically increase when you save a purchase!

### **6. Expenses** 💰

**Add Expense:**
1. Go to **Expenses** → Click **"Add Expense"**
2. Fill in:
   - Category (Rent, Salaries, Utilities, etc.)
   - Amount
   - Date
   - Paid To
   - Notes (optional)
3. Click **"Save"**

**View Expenses:**
- See all expenses in a list
- Filter by search
- View total expenses at the top

---

## 🗄️ Database Access

### **View Database Data**

**Method 1: Via Browser (Easiest)**
Open these URLs in your browser while the server is running:

- **Database Statistics**: http://localhost:5000/api/db-stats
- **All Users**: http://localhost:5000/api/users
- **Items for User 1**: http://localhost:5000/api/items/1
- **Invoices for User 1**: http://localhost:5000/api/invoices/1

**Method 2: DB Browser for SQLite**
1. Download: https://sqlitebrowser.org/
2. Install and open
3. Click **"Open Database"**
4. Navigate to: `C:\Bhushan Workspace\Stock Management App\server\database.sqlite`
5. Browse all tables and data

**Method 3: VS Code Extension**
1. In VS Code, go to Extensions
2. Search for **"SQLite Viewer"**
3. Install it
4. Right-click `server/database.sqlite` → **"Open Database"**

---

## 🔧 Troubleshooting

### **Server Won't Start**
```powershell
# Make sure you're in the correct directory
cd "C:\Bhushan Workspace\Stock Management App\server"

# Check if port 5000 is already in use
netstat -ano | findstr :5000

# If port is in use, kill the process or change PORT in index.js
```

### **Frontend Won't Start**
```powershell
# Make sure you're in the root directory
cd "C:\Bhushan Workspace\Stock Management App"

# Try reinstalling dependencies
npm install

# Then start again
npm run dev
```

### **Can't Login**
- Make sure the backend server is running (check http://localhost:5000)
- Check browser console for errors (F12)
- Try creating a new account

### **PDF Download Not Working**
- Make sure you're logged in
- Check if the invoice has items
- Check browser's download settings

---

## 📁 Project Structure

```
Stock Management App/
├── server/                  # Backend (Node.js + Express)
│   ├── index.js            # Main server file
│   ├── db.js               # Database connection
│   └── database.sqlite     # SQLite database file
│
├── src/                    # Frontend (React + TypeScript)
│   ├── components/         # Reusable UI components
│   ├── pages/             # Main application pages
│   ├── store/             # State management (Zustand)
│   ├── utils/             # Utility functions (PDF generator)
│   └── App.tsx            # Main app component
│
└── package.json           # Dependencies
```

---

## 🔐 Security Notes

⚠️ **Important**: This is a development version. For production use:
- Add password hashing (bcrypt)
- Use HTTPS
- Add proper authentication tokens (JWT)
- Implement role-based access control
- Regular database backups

---

## 💾 Backup Your Data

**Backup the Database:**
Simply copy this file to a safe location:
```
C:\Bhushan Workspace\Stock Management App\server\database.sqlite
```

**Restore from Backup:**
Replace the current `database.sqlite` file with your backup copy.

---

## 📞 Support

**Database Location**: `C:\Bhushan Workspace\Stock Management App\server\database.sqlite`

**API Server**: http://localhost:5000

**Frontend App**: http://localhost:5174

**Logs**: Check the terminal windows where you started the server and frontend

---

## ✅ Feature Checklist

- ✅ User Authentication (Login/Register)
- ✅ Dashboard with Key Metrics
- ✅ Items Management (CRUD)
- ✅ Customer Management (CRUD)
- ✅ Sales Invoices with PDF Download
- ✅ Purchase Management with Auto Stock Update
- ✅ Expense Tracking
- ✅ Search & Filter
- ✅ Data Persistence (SQLite Database)
- ✅ Responsive Design (Mobile & Desktop)

---

## 🎓 Tips for Best Use

1. **Regular Backups**: Copy `database.sqlite` file daily
2. **Low Stock Alerts**: Set appropriate alert levels for each item
3. **Customer Records**: Keep customer info updated for better tracking
4. **Invoice Numbering**: System auto-generates unique invoice numbers
5. **PDF Storage**: Downloaded invoices are saved in your Downloads folder

---

**Version**: 1.0  
**Last Updated**: November 22, 2025  
**Database**: SQLite (File-based)  
**Tech Stack**: React + TypeScript + Node.js + Express
