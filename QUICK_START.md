# Quick Start Guide - Stock Management App

## 🚀 Getting Started

### Prerequisites
- Node.js installed (v14 or higher)
- Windows OS (for batch files)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Admin Account**
   ```bash
   cd server
   node createAdmin.js
   ```
   
   This creates an admin account:
   - **Username**: `admin`
   - **Password**: `admin123`

3. **Configure Email (Optional)**
   - Copy `.env.example` to `.env`
   - Fill in your email credentials
   - See `EMAIL_SETUP_GUIDE.md` for details
   - **Note**: App works without email in development mode

### Running the Application

#### Option 1: Using Batch Files (Recommended)

1. **Start Backend**
   - Double-click `START_BACKEND.bat`
   - Wait for "Server running on port 5000"

2. **Start Frontend**
   - Double-click `START_FRONTEND.bat`
   - Browser will open automatically at http://localhost:5174

#### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd server
node index.js
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## 📱 Using the Application

### First Time User

1. **Register a New Account**
   - Go to http://localhost:5174/register
   - Fill in:
     - Store Name
     - Email (will receive OTP)
     - Username
     - Password
   - Click "Verify" next to email
   - Enter OTP from email (or check console in dev mode)
   - Click "Create Account"

2. **Login**
   - Go to http://localhost:5174/login
   - Enter username and password
   - Click "Sign In"

### Login Options

#### Password Login
- Standard username/password authentication
- Route: `/login`

#### OTP Login (Email-based)
- Click "Login with OTP instead" on login page
- Enter your email address
- Receive 6-digit OTP via email
- Enter OTP to login
- Can resend OTP after 60 seconds
- Route: `/otp-login`

### Admin Access

1. **Login as Admin**
   - Username: `admin`
   - Password: `admin123`

2. **Access Admin Panel**
   - Navigate to `/admin` after login
   - View all users
   - Manage subscriptions
   - Edit user details

## 🎯 Key Features

### For All Users
- ✅ Dashboard with analytics
- ✅ Inventory management
- ✅ Customer management
- ✅ Invoice creation and management
- ✅ Purchase tracking
- ✅ Expense recording
- ✅ Professional PDF invoices
- ✅ Settings management (stored in database)

### Data Isolation
- Each user sees only their own data
- Items, invoices, customers, expenses are user-specific
- Settings are unique per user
- Admin can view all users

### Authentication
- Password-based login
- Email OTP login
- Secure session management
- User registration with email verification

## 📊 Application Structure

```
Stock Management App/
├── server/                 # Backend
│   ├── index.js           # Main server file
│   ├── db.js              # Database connection
│   ├── createAdmin.js     # Admin creation script
│   └── database.sqlite    # SQLite database
├── src/                   # Frontend
│   ├── pages/            # All pages
│   ├── components/       # Reusable components
│   ├── store/            # State management
│   └── context/          # React context
├── START_BACKEND.bat     # Start backend server
├── START_FRONTEND.bat    # Start frontend dev server
└── .env                  # Environment variables (create this)
```

## 🔧 Configuration

### Database
- SQLite database: `server/database.sqlite`
- Automatically created on first run
- Tables: Users, UserSettings, Items, Customers, Invoices, Expenses, Purchases

### Email (Optional)
- Required for OTP login
- See `EMAIL_SETUP_GUIDE.md`
- Works without email in dev mode (OTP shown in console)

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5000 is available
- Verify Node.js is installed: `node --version`
- Check for errors in console

### Frontend won't start
- Check if port 5174 is available
- Run `npm install` again
- Clear browser cache

### Admin login not working
- Run `node server/createAdmin.js`
- Use exact credentials: `admin` / `admin123`

### Email OTP not working
- Check `.env` configuration
- Verify email credentials
- Check spam folder
- In dev mode, OTP shown in console

### Data not saving
- Ensure backend is running
- Check browser console for errors
- Verify database file exists

## 📚 Documentation

- `COMPLETE_FIX_SUMMARY.md` - Detailed fix documentation
- `EMAIL_SETUP_GUIDE.md` - Email configuration guide
- `USER_GUIDE.md` - User manual
- `DEVELOPMENT_SUMMARY.md` - Development notes

## 🔐 Security Notes

### Development
- Passwords stored in plain text (for development)
- OTP shown in response if email fails
- No rate limiting

### Production Recommendations
1. Implement password hashing (bcrypt)
2. Use JWT for authentication
3. Add rate limiting for OTP requests
4. Use HTTPS
5. Implement proper session management
6. Regular database backups

## 🎨 Default Credentials

### Admin Account
- Username: `admin`
- Password: `admin123`
- Role: Admin
- Access: All users and data

### Test User (Create via registration)
- Create your own account
- Each user has isolated data
- Settings stored in database

## 📞 Support

### Common Issues
1. **Port already in use**: Change port in `server/index.js` (line 6)
2. **Database locked**: Close other connections to database
3. **Email not sending**: Check `EMAIL_SETUP_GUIDE.md`

### Getting Help
- Check documentation files
- Review console logs (both frontend and backend)
- Verify database schema
- Check network tab in browser DevTools

## 🚀 Next Steps

1. ✅ Start the application
2. ✅ Create admin account
3. ✅ Register a user account
4. ✅ Login and explore features
5. ✅ Configure email (optional)
6. ✅ Customize settings
7. ✅ Add items and customers
8. ✅ Create your first invoice

## 📝 Notes

- All data is stored in SQLite database
- Settings are per-user and stored in database
- Each user has complete data isolation
- Admin can manage all users
- Email configuration is optional for development

---

**Version**: 2.0.0  
**Last Updated**: November 23, 2025  
**Support**: See documentation files for detailed guides
