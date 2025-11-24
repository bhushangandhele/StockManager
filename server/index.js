import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from parent directory
dotenv.config({ path: join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Stock Manager Backend API',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: 'connected'
    });
});

// Email configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Store OTPs temporarily (in production, use Redis or database)
const otpStore = new Map();

let db;

const addColumnIfNotExists = async (table, column, type) => {
    try {
        await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    } catch (err) {
        // Column likely exists
    }
};

const initDB = async () => {
    db = await connectDB();

    // 1. Users Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      storeName TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'user',
      status TEXT DEFAULT 'active',
      subscriptionStatus TEXT DEFAULT 'active',
      subscriptionExpiry DATETIME,
      otp TEXT,
      otpExpiry DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Add new columns if they don't exist
    await addColumnIfNotExists('Users', 'email', 'TEXT');
    await addColumnIfNotExists('Users', 'role', 'TEXT DEFAULT "user"');
    await addColumnIfNotExists('Users', 'status', 'TEXT DEFAULT "active"');
    await addColumnIfNotExists('Users', 'subscriptionStatus', 'TEXT DEFAULT "active"');
    await addColumnIfNotExists('Users', 'subscriptionExpiry', 'DATETIME');
    await addColumnIfNotExists('Users', 'otp', 'TEXT');
    await addColumnIfNotExists('Users', 'otpExpiry', 'DATETIME');

    // 2. User Settings Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS UserSettings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL UNIQUE,
      ownerName TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      city TEXT,
      state TEXT,
      pincode TEXT,
      gstin TEXT,
      pan TEXT,
      bankName TEXT,
      accountNumber TEXT,
      ifscCode TEXT,
      upiId TEXT,
      termsConditions TEXT,
      invoicePrefix TEXT DEFAULT 'INV',
      taxRate REAL DEFAULT 18,
      currency TEXT DEFAULT 'INR',
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    // 3. Items Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT,
      description TEXT,
      hsn TEXT,
      unit TEXT DEFAULT 'pcs',
      purchasePrice REAL DEFAULT 0,
      salePrice REAL DEFAULT 0,
      taxRate REAL DEFAULT 0,
      stock REAL DEFAULT 0,
      lowStockAlert REAL DEFAULT 5,
      category TEXT,
      userId INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    // 4. Customers Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      gstin TEXT,
      balance REAL DEFAULT 0,
      userId INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    // 5. Invoices Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Invoices (
      id TEXT PRIMARY KEY,
      invoiceNumber TEXT NOT NULL,
      customerId TEXT,
      customerName TEXT,
      date TEXT NOT NULL,
      dueDate TEXT,
      items TEXT NOT NULL,
      subtotal REAL DEFAULT 0,
      taxTotal REAL DEFAULT 0,
      discountTotal REAL DEFAULT 0,
      total REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      paymentMode TEXT,
      notes TEXT,
      userId INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    // 6. Expenses Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Expenses (
      id TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT,
      date TEXT NOT NULL,
      userId INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    // 7. Purchases Table
    await db.exec(`
    CREATE TABLE IF NOT EXISTS Purchases (
      id TEXT PRIMARY KEY,
      invoiceNumber TEXT NOT NULL,
      supplierId TEXT,
      customerId TEXT,
      date TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL DEFAULT 0,
      taxTotal REAL DEFAULT 0,
      discountTotal REAL DEFAULT 0,
      total REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      userId INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES Users(id)
    )
  `);

    console.log('✓ Database tables initialized');

    // --- AUTH ROUTES ---

    app.post('/api/register', async (req, res) => {
        const { username, password, storeName, email } = req.body;
        try {
            const result = await db.run(
                'INSERT INTO Users (username, password, storeName, email, role, subscriptionStatus) VALUES (?, ?, ?, ?, "user", "active")',
                [username, password, storeName, email]
            );

            // Create default settings for new user
            await db.run(
                'INSERT INTO UserSettings (userId) VALUES (?)',
                [result.lastID]
            );

            // Clear OTP from memory after successful registration
            if (email) {
                otpStore.delete(email);
            }

            res.status(201).json({ message: 'User registered successfully' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/login', async (req, res) => {
        const { username, password } = req.body;
        try {
            const user = await db.get('SELECT * FROM Users WHERE username = ?', [username]);

            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            if (user.password !== password) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            // Check user status
            if (user.status === 'deleted') {
                return res.status(403).json({
                    message: 'Account Deleted',
                    details: 'This account has been deleted. Please contact support if you believe this is an error.'
                });
            }

            if (user.status === 'suspended') {
                return res.status(403).json({
                    message: 'Account Suspended',
                    details: 'Your account has been temporarily suspended. Please contact support for more information.'
                });
            }

            if (user.status === 'inactive') {
                return res.status(403).json({
                    message: 'Account Inactive',
                    details: 'Your account is currently inactive. Please contact support to reactivate your account.'
                });
            }

            // Check subscription status
            if (user.subscriptionStatus === 'expired') {
                if (user.subscriptionExpiry && new Date(user.subscriptionExpiry) < new Date()) {
                    return res.status(403).json({
                        message: 'Subscription Expired',
                        details: 'Your subscription has expired. Please renew to continue using the service.'
                    });
                }
            }

            // Login successful
            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    username: user.username,
                    storeName: user.storeName,
                    role: user.role,
                    status: user.status,
                    subscriptionStatus: user.subscriptionStatus,
                    subscriptionExpiry: user.subscriptionExpiry
                }
            });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- ADMIN ROUTES ---

    app.get('/api/admin/users', async (req, res) => {
        try {
            const users = await db.all('SELECT id, username, storeName, role, subscriptionStatus, subscriptionExpiry, createdAt FROM Users');
            res.json(users);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.put('/api/admin/users/:id', async (req, res) => {
        const { username, password, storeName, subscriptionStatus, subscriptionExpiry } = req.body;
        try {
            // Build query dynamically based on provided fields
            let query = 'UPDATE Users SET ';
            const params = [];

            if (username) { query += 'username = ?, '; params.push(username); }
            if (password) { query += 'password = ?, '; params.push(password); }
            if (storeName) { query += 'storeName = ?, '; params.push(storeName); }
            if (subscriptionStatus) { query += 'subscriptionStatus = ?, '; params.push(subscriptionStatus); }
            if (subscriptionExpiry) { query += 'subscriptionExpiry = ?, '; params.push(subscriptionExpiry); }

            query = query.slice(0, -2); // Remove last comma
            query += ' WHERE id = ?';
            params.push(req.params.id);

            await db.run(query, params);
            res.json({ message: 'User updated successfully' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Update user status (suspend, activate, delete)
    app.put('/api/admin/users/:id/status', async (req, res) => {
        const { status } = req.body;
        const userId = req.params.id;

        // Validate status
        const validStatuses = ['active', 'inactive', 'suspended', 'deleted'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be one of: active, inactive, suspended, deleted' });
        }

        try {
            await db.run('UPDATE Users SET status = ? WHERE id = ?', [status, userId]);
            res.json({ message: `User status updated to ${status} successfully` });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Delete user (soft delete - sets status to 'deleted')
    app.delete('/api/admin/users/:id', async (req, res) => {
        const userId = req.params.id;

        try {
            // Soft delete by setting status to 'deleted'
            await db.run('UPDATE Users SET status = ? WHERE id = ?', ['deleted', userId]);
            res.json({ message: 'User deleted successfully' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Get all users including status
    app.get('/api/admin/users/all', async (req, res) => {
        try {
            const users = await db.all('SELECT id, username, storeName, email, role, status, subscriptionStatus, subscriptionExpiry, createdAt FROM Users');
            res.json(users);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- OTP ROUTES ---

    // Registration OTP - doesn't require existing user
    app.post('/api/send-registration-otp', async (req, res) => {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        try {
            // Check if email is already registered
            const existingUser = await db.get('SELECT * FROM Users WHERE email = ?', [email]);
            if (existingUser) {
                return res.status(400).json({ error: 'Email already registered. Please login instead.' });
            }

            // Generate 6-digit OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            // Store in memory (since user doesn't exist in DB yet)
            otpStore.set(email, { otp, expiry: otpExpiry });

            // Send email
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER || 'Stock Manager <noreply@stockmanager.com>',
                    to: email,
                    subject: 'Verify Your Email - Stock Manager Registration',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <h2 style="color: #2563eb;">Welcome to Stock Manager! 🎉</h2>
                            <p>Thank you for registering with Stock Manager.</p>
                            <p>Your email verification code is:</p>
                            <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
                                ${otp}
                            </div>
                            <p style="color: #6b7280;">This code will expire in 10 minutes.</p>
                            <p style="color: #6b7280; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
                        </div>
                    `
                });

                console.log(`[Registration OTP] Sent to ${email}: ${otp}`);
                res.json({ message: 'OTP sent successfully to your email' });
            } catch (emailError) {
                console.error('Email sending failed:', emailError);
                // Fallback: return OTP in response for development
                res.json({
                    message: 'Email service unavailable. OTP shown for development only.',
                    otp, // Remove this in production
                    warning: 'Please configure email settings in production'
                });
            }
        } catch (err) {
            console.error('Registration OTP error:', err);
            res.status(500).json({ error: 'Failed to generate OTP' });
        }
    });

    // Verify registration OTP
    app.post('/api/verify-registration-otp', async (req, res) => {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ error: 'Email and OTP are required' });
        }

        try {
            // Check OTP from memory store
            const storedOTP = otpStore.get(email);

            if (!storedOTP) {
                return res.status(401).json({ error: 'No OTP found. Please request a new one.' });
            }

            // Check if OTP matches
            if (storedOTP.otp !== otp) {
                return res.status(401).json({ error: 'Invalid OTP' });
            }

            // Check if OTP is expired
            if (storedOTP.expiry < new Date()) {
                otpStore.delete(email);
                return res.status(401).json({ error: 'OTP has expired. Please request a new one.' });
            }

            // OTP is valid - don't delete yet, will delete after successful registration
            res.json({ message: 'Email verified successfully', verified: true });
        } catch (err) {
            console.error('OTP verification error:', err);
            res.status(500).json({ error: 'Failed to verify OTP' });
        }
    });

    // Login OTP - requires existing user
    app.post('/api/send-otp', async (req, res) => {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        try {
            // Check if user exists with this email
            const user = await db.get('SELECT * FROM Users WHERE email = ?', [email]);
            if (!user) {
                return res.status(404).json({ error: 'No account found with this email' });
            }

            // Generate 6-digit OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            // Store OTP in database
            await db.run(
                'UPDATE Users SET otp = ?, otpExpiry = ? WHERE email = ?',
                [otp, otpExpiry.toISOString(), email]
            );

            // Store in memory as backup
            otpStore.set(email, { otp, expiry: otpExpiry });

            // Send email
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER || 'Stock Manager <noreply@stockmanager.com>',
                    to: email,
                    subject: 'Your OTP for Stock Manager Login',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <h2 style="color: #2563eb;">Stock Manager - Login OTP</h2>
                            <p>Your One-Time Password (OTP) for login is:</p>
                            <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
                                ${otp}
                            </div>
                            <p style="color: #6b7280;">This OTP will expire in 10 minutes.</p>
                            <p style="color: #6b7280; font-size: 12px;">If you didn't request this OTP, please ignore this email.</p>
                        </div>
                    `
                });

                console.log(`[OTP] Sent to ${email}: ${otp}`);
                res.json({ message: 'OTP sent successfully to your email' });
            } catch (emailError) {
                console.error('Email sending failed:', emailError);
                // Fallback: return OTP in response for development
                res.json({
                    message: 'Email service unavailable. OTP shown for development only.',
                    otp, // Remove this in production
                    warning: 'Please configure email settings in production'
                });
            }
        } catch (err) {
            console.error('OTP generation error:', err);
            res.status(500).json({ error: 'Failed to generate OTP' });
        }
    });

    app.post('/api/verify-otp', async (req, res) => {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ error: 'Email and OTP are required' });
        }

        try {
            const user = await db.get(
                'SELECT * FROM Users WHERE email = ? AND otp = ?',
                [email, otp]
            );

            if (!user) {
                return res.status(401).json({ error: 'Invalid OTP' });
            }

            // Check if OTP is expired
            if (user.otpExpiry && new Date(user.otpExpiry) < new Date()) {
                return res.status(401).json({ error: 'OTP has expired. Please request a new one.' });
            }

            // Clear OTP after successful verification
            await db.run(
                'UPDATE Users SET otp = NULL, otpExpiry = NULL WHERE id = ?',
                [user.id]
            );
            otpStore.delete(email);

            // Return user data
            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    username: user.username,
                    storeName: user.storeName,
                    email: user.email,
                    role: user.role,
                    subscriptionStatus: user.subscriptionStatus
                }
            });
        } catch (err) {
            console.error('OTP verification error:', err);
            res.status(500).json({ error: 'Failed to verify OTP' });
        }
    });

    // --- ITEMS ROUTES ---

    app.get('/api/items/:userId', async (req, res) => {
        try {
            const items = await db.all('SELECT * FROM Items WHERE userId = ?', [req.params.userId]);
            res.json(items);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/items', async (req, res) => {
        const { id, name, sku, purchasePrice, salePrice, stock, lowStockAlert, userId } = req.body;
        try {
            await db.run(
                'INSERT OR REPLACE INTO Items (id, name, sku, purchasePrice, salePrice, stock, lowStockAlert, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [id, name, sku, purchasePrice, salePrice, stock, lowStockAlert, userId]
            );
            res.json({ message: 'Item saved' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.delete('/api/items/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM Items WHERE id = ?', [req.params.id]);
            res.json({ message: 'Item deleted' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- INVOICES ROUTES ---

    app.get('/api/invoices/:userId', async (req, res) => {
        try {
            const invoices = await db.all('SELECT * FROM Invoices WHERE userId = ?', [req.params.userId]);
            // Parse items JSON
            const parsedInvoices = invoices.map(inv => ({
                ...inv,
                items: inv.items ? JSON.parse(inv.items) : []
            }));
            res.json(parsedInvoices);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/invoices', async (req, res) => {
        const { id, invoiceNumber, customerId, customerName, total, date, items, subtotal, taxTotal, discountTotal, status, paymentMode, userId } = req.body;
        try {
            await db.run(
                `INSERT OR REPLACE INTO Invoices 
            (id, invoiceNumber, customerId, customerName, total, date, items, subtotal, taxTotal, discountTotal, status, paymentMode, userId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [id, invoiceNumber, customerId, customerName, total, date, JSON.stringify(items), subtotal, taxTotal, discountTotal, status, paymentMode, userId]
            );
            res.json({ message: 'Invoice saved' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.delete('/api/invoices/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM Invoices WHERE id = ?', [req.params.id]);
            res.json({ message: 'Invoice deleted' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- CUSTOMERS ROUTES ---

    app.get('/api/customers/:userId', async (req, res) => {
        try {
            const customers = await db.all('SELECT * FROM Customers WHERE userId = ?', [req.params.userId]);
            res.json(customers);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/customers', async (req, res) => {
        const { id, name, phone, email, address, userId } = req.body;
        try {
            await db.run(
                'INSERT OR REPLACE INTO Customers (id, name, phone, email, address, userId) VALUES (?, ?, ?, ?, ?, ?)',
                [id, name, phone, email, address, userId]
            );
            res.json({ message: 'Customer saved' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.delete('/api/customers/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM Customers WHERE id = ?', [req.params.id]);
            res.json({ message: 'Customer deleted' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- EXPENSES ROUTES ---

    app.get('/api/expenses/:userId', async (req, res) => {
        try {
            const expenses = await db.all('SELECT * FROM Expenses WHERE userId = ?', [req.params.userId]);
            res.json(expenses);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/expenses', async (req, res) => {
        const { id, description, amount, category, date, userId } = req.body;
        try {
            await db.run(
                'INSERT OR REPLACE INTO Expenses (id, description, amount, category, date, userId) VALUES (?, ?, ?, ?, ?, ?)',
                [id, description, amount, category, date, userId]
            );
            res.json({ message: 'Expense saved' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.delete('/api/expenses/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM Expenses WHERE id = ?', [req.params.id]);
            res.json({ message: 'Expense deleted' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- PURCHASES ROUTES ---

    app.get('/api/purchases/:userId', async (req, res) => {
        try {
            const purchases = await db.all('SELECT * FROM Purchases WHERE userId = ?', [req.params.userId]);
            const parsedPurchases = purchases.map(p => ({
                ...p,
                items: p.items ? JSON.parse(p.items) : []
            }));
            res.json(parsedPurchases);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/purchases', async (req, res) => {
        const { id, invoiceNumber, supplierId, customerId, total, date, items, subtotal, taxTotal, discountTotal, status, userId } = req.body;
        try {
            await db.run(
                `INSERT OR REPLACE INTO Purchases 
            (id, invoiceNumber, supplierId, customerId, total, date, items, subtotal, taxTotal, discountTotal, status, userId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [id, invoiceNumber, supplierId, customerId, total, date, JSON.stringify(items), subtotal, taxTotal, discountTotal, status, userId]
            );
            res.json({ message: 'Purchase saved' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.delete('/api/purchases/:id', async (req, res) => {
        try {
            await db.run('DELETE FROM Purchases WHERE id = ?', [req.params.id]);
            res.json({ message: 'Purchase deleted' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- USER SETTINGS ROUTES ---

    app.get('/api/settings/:userId', async (req, res) => {
        try {
            const settings = await db.get('SELECT * FROM UserSettings WHERE userId = ?', [req.params.userId]);
            if (!settings) {
                // Create default settings if not exists
                await db.run('INSERT INTO UserSettings (userId) VALUES (?)', [req.params.userId]);
                const newSettings = await db.get('SELECT * FROM UserSettings WHERE userId = ?', [req.params.userId]);
                return res.json(newSettings);
            }
            res.json(settings);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/settings/:userId', async (req, res) => {
        const { userId } = req.params;
        const settings = req.body;

        try {
            // Check if settings exist
            const existing = await db.get('SELECT * FROM UserSettings WHERE userId = ?', [userId]);

            if (existing) {
                // Update existing settings
                await db.run(`
                    UPDATE UserSettings SET 
                        ownerName = ?, email = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ?,
                        gstin = ?, pan = ?, bankName = ?, accountNumber = ?, ifscCode = ?, upiId = ?,
                        termsConditions = ?, invoicePrefix = ?, taxRate = ?, currency = ?
                    WHERE userId = ?
                `, [
                    settings.ownerName, settings.email, settings.phone, settings.address,
                    settings.city, settings.state, settings.pincode, settings.gstin, settings.pan,
                    settings.bankName, settings.accountNumber, settings.ifscCode, settings.upiId,
                    settings.termsConditions, settings.invoicePrefix, settings.taxRate, settings.currency,
                    userId
                ]);
            } else {
                // Insert new settings
                await db.run(`
                    INSERT INTO UserSettings (
                        userId, ownerName, email, phone, address, city, state, pincode,
                        gstin, pan, bankName, accountNumber, ifscCode, upiId,
                        termsConditions, invoicePrefix, taxRate, currency
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, [
                    userId, settings.ownerName, settings.email, settings.phone, settings.address,
                    settings.city, settings.state, settings.pincode, settings.gstin, settings.pan,
                    settings.bankName, settings.accountNumber, settings.ifscCode, settings.upiId,
                    settings.termsConditions, settings.invoicePrefix, settings.taxRate, settings.currency
                ]);
            }

            res.json({ message: 'Settings saved successfully' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // --- STATS ---

    app.get('/api/db-stats', async (req, res) => {
        try {
            const userCount = await db.get('SELECT COUNT(*) as count FROM Users');
            const itemCount = await db.get('SELECT COUNT(*) as count FROM Items');
            const invoiceCount = await db.get('SELECT COUNT(*) as count FROM Invoices');
            const customerCount = await db.get('SELECT COUNT(*) as count FROM Customers');
            const expenseCount = await db.get('SELECT COUNT(*) as count FROM Expenses');
            const purchaseCount = await db.get('SELECT COUNT(*) as count FROM Purchases');

            res.json({
                users: userCount.count,
                items: itemCount.count,
                invoices: invoiceCount.count,
                customers: customerCount.count,
                expenses: expenseCount.count,
                purchases: purchaseCount.count,
                databaseType: 'SQLite',
                databasePath: './database.sqlite'
            });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    app.listen(PORT, () => {
        console.log(`\n✓ Server running on port ${PORT}`);
        console.log(`✓ Database: SQLite (${process.cwd()}/database.sqlite)`);
        console.log(`\n📊 API Endpoints:`);
        console.log(`  - http://localhost:${PORT}/api/db-stats`);
        console.log(`  - http://localhost:${PORT}/api/users`);
        console.log(`\n🌐 Frontend: http://localhost:5174\n`);
    });
};

// Initialize database and start server
initDB().catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});
