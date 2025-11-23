import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

async function checkAdmin() {
    try {
        const db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        console.log('Checking admin user in database...\n');

        const admin = await db.get('SELECT * FROM Users WHERE username = ?', ['admin']);

        if (admin) {
            console.log('✅ Admin user found:');
            console.log('-----------------------------------');
            console.log('ID:', admin.id);
            console.log('Username:', admin.username);
            console.log('Password:', admin.password);
            console.log('Store Name:', admin.storeName);
            console.log('Role:', admin.role);
            console.log('Subscription:', admin.subscriptionStatus);
            console.log('-----------------------------------\n');

            console.log('Login credentials:');
            console.log('Username: admin');
            console.log('Password: admin123');
            console.log('\nIf login fails, the password in database might be different.');
            console.log('Current password in DB:', admin.password);
        } else {
            console.log('❌ Admin user NOT found in database!');
            console.log('Run: node createAdmin.js to create admin user');
        }

        await db.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkAdmin();
