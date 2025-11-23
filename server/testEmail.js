import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory and load .env from parent
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

console.log('Testing Email Configuration...\n');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '***configured***' : 'NOT SET');
console.log('');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Test email
const testOTP = Math.floor(100000 + Math.random() * 900000).toString();

console.log('Sending test email...');
console.log('Test OTP:', testOTP);
console.log('');

transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER, // Send to yourself
    subject: 'Stock Manager - Email Configuration Test',
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">✅ Email Configuration Successful!</h2>
            <p>Your Stock Manager application is now configured to send emails.</p>
            <p>Test OTP: <strong style="font-size: 24px; color: #2563eb;">${testOTP}</strong></p>
            <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #6b7280; font-size: 14px;">
                This is a test email from your Stock Management App.<br>
                If you received this, your email configuration is working correctly!
            </p>
        </div>
    `
})
    .then(() => {
        console.log('✅ SUCCESS! Test email sent successfully!');
        console.log('Check your inbox:', process.env.EMAIL_USER);
        console.log('\nYour email configuration is working correctly! 🎉');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ ERROR: Failed to send email');
        console.error('Error details:', error.message);
        console.log('\nPlease check:');
        console.log('1. Email and password are correct in .env file');
        console.log('2. You are using Gmail App Password (not regular password)');
        console.log('3. 2-Factor Authentication is enabled on your Gmail account');
        console.log('4. Internet connection is working');
        process.exit(1);
    });
