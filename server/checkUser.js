import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

async function checkUser() {
    try {
        const db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        const user = await db.get('SELECT * FROM Users WHERE username = ?', ['admin']);

        if (user) {
            console.log('✓ Admin user found in database:');
            console.log('  ID:', user.id);
            console.log('  Username:', user.username);
            console.log('  Password:', user.password);
            console.log('  Store Name:', user.storeName);
            console.log('  Role:', user.role);
            console.log('  Subscription Status:', user.subscriptionStatus);
        } else {
            console.log('✗ Admin user NOT found in database');
        }

        await db.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkUser();
