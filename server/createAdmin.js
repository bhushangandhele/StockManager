import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

async function createAdmin() {
    try {
        const db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        // Ensure Users table exists
        await db.exec(`
            CREATE TABLE IF NOT EXISTS Users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT NOT NULL UNIQUE,
              password TEXT NOT NULL,
              storeName TEXT NOT NULL,
              role TEXT DEFAULT 'user',
              subscriptionStatus TEXT DEFAULT 'active',
              subscriptionExpiry DATETIME,
              otp TEXT,
              createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const adminUser = {
            username: 'admin',
            password: 'admin123',
            storeName: 'Admin Store',
            role: 'admin',
            subscriptionStatus: 'active'
        };

        const existing = await db.get('SELECT * FROM Users WHERE username = ?', [adminUser.username]);

        if (existing) {
            console.log('Admin user already exists. Updating password and role...');
            await db.run('UPDATE Users SET password = ?, role = ?, subscriptionStatus = ? WHERE username = ?',
                ['admin123', 'admin', 'active', 'admin']);
        } else {
            console.log('Creating new admin user...');
            await db.run(
                'INSERT INTO Users (username, password, storeName, role, subscriptionStatus) VALUES (?, ?, ?, ?, ?)',
                [adminUser.username, adminUser.password, adminUser.storeName, adminUser.role, adminUser.subscriptionStatus]
            );
        }

        console.log('----------------------------------------');
        console.log('Admin Credentials Created/Updated:');
        console.log('Username: admin');
        console.log('Password: admin123');
        console.log('----------------------------------------');

    } catch (err) {
        console.error('Error creating admin:', err);
    }
}

createAdmin();
