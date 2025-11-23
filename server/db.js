import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export const connectDB = async () => {
    try {
        const db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        console.log('✓ Connected to SQLite Database');
        console.log('✓ Database location: ./database.sqlite');
        return db;
    } catch (err) {
        console.error('Database Connection Failed:', err);
        process.exit(1);
    }
};
