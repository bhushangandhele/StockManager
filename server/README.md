# Stock Manager Backend

Express.js backend server for Stock Manager application with SQLite database.

## Features

- RESTful API for stock management
- SQLite database for data persistence
- User authentication with OTP email verification
- Admin panel support
- CRUD operations for items, invoices, customers, expenses, and purchases

## Local Development

### Start the server

```bash
npm run server
```

Or directly:
```bash
node server/index.js
```

The server will run on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /` - API status
- `GET /health` - Health check with uptime

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/send-otp` - Send OTP for login
- `POST /api/verify-otp` - Verify OTP
- `POST /api/send-registration-otp` - Send OTP for registration
- `POST /api/verify-registration-otp` - Verify registration OTP

### Items
- `GET /api/items/:userId` - Get all items for user
- `POST /api/items` - Create/Update item
- `DELETE /api/items/:id` - Delete item

### Invoices
- `GET /api/invoices/:userId` - Get all invoices
- `POST /api/invoices` - Create/Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

### Customers
- `GET /api/customers/:userId` - Get all customers
- `POST /api/customers` - Create/Update customer
- `DELETE /api/customers/:id` - Delete customer

### Expenses
- `GET /api/expenses/:userId` - Get all expenses
- `POST /api/expenses` - Create/Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Purchases
- `GET /api/purchases/:userId` - Get all purchases
- `POST /api/purchases` - Create/Update purchase
- `DELETE /api/purchases/:id` - Delete purchase

### Settings
- `GET /api/settings/:userId` - Get user settings
- `POST /api/settings/:userId` - Update user settings

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/all` - Get all users with status
- `PUT /api/admin/users/:id` - Update user
- `PUT /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Soft delete user

### Stats
- `GET /api/db-stats` - Database statistics

## Environment Variables

Create a `.env` file in the root directory:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
NODE_ENV=development
PORT=5000
```

## Database

- **Type**: SQLite
- **Location**: `server/database.sqlite`
- **Tables**: Users, UserSettings, Items, Customers, Invoices, Expenses, Purchases

### Backup Database

```bash
npm run db:backup
```

### Check Database Stats

```bash
npm run db:stats
```

## Deployment

See `BACKEND_DEPLOYMENT.md` for detailed deployment instructions.

### Quick Deploy Options

1. **Render.com** (Recommended)
   - Free tier available
   - Persistent disk for SQLite
   - See `DEPLOYMENT_COMPLETE.md`

2. **Railway.app**
   - $5 free credit monthly
   - Run: `deploy-backend.bat` (Windows)

3. **Heroku**
   - Requires credit card
   - See `BACKEND_DEPLOYMENT.md`

## Files

- `index.js` - Main server file with all routes
- `db.js` - Database connection configuration
- `checkAdmin.js` - Admin user verification utility
- `createAdmin.js` - Create admin user utility
- `testEmail.js` - Test email configuration
- `database.sqlite` - SQLite database file

## Scripts

```bash
# Start server (development)
npm run server

# Start server (production)
npm run server:prod

# Watch mode (requires nodemon)
npm run server:dev

# Backup database
npm run db:backup

# Check database stats
npm run db:stats
```

## Security

- Passwords should be hashed in production (currently plain text)
- OTPs stored temporarily in memory
- Environment variables for sensitive data
- CORS configured for specific origins
- Status-based user access control

## Support

For issues or questions, check:
- `BACKEND_DEPLOYMENT.md` - Deployment guide
- `EMAIL_SETUP_GUIDE.md` - Email configuration
- `DEPLOYMENT_COMPLETE.md` - Full deployment walkthrough
