# Email Configuration Guide

## Setting Up Email for OTP Functionality

The Stock Management App now supports email-based OTP login. Follow these steps to configure email sending:

## Option 1: Gmail (Recommended for Testing)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Click on "Security" in the left sidebar
3. Under "Signing in to Google", click on "2-Step Verification"
4. Follow the prompts to enable 2FA

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" as the app
3. Select "Windows Computer" as the device (or Other)
4. Click "Generate"
5. Copy the 16-character password (remove spaces)

### Step 3: Create .env File
Create a file named `.env` in the root directory of the project:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
```

Example:
```env
EMAIL_USER=mystockapp@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

## Option 2: Other Email Providers

### Outlook/Hotmail
```env
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
```

Update `server/index.js` line 11-16:
```javascript
const transporter = nodemailer.createTransport({
    host: 'smtp-mail.outlook.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
```

### Custom SMTP Server
```env
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASS=your-password
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587
```

Update `server/index.js`:
```javascript
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
```

## Development Mode (No Email Configuration)

If you don't configure email, the app will still work in development mode:
- OTP will be shown in the API response
- OTP will be displayed in a toast notification
- OTP will be logged to the console

This is useful for testing without setting up email.

## Testing Email Configuration

### Test 1: Send OTP
1. Start the backend: `START_BACKEND.bat`
2. Go to: http://localhost:5174/otp-login
3. Enter your email address
4. Click "Send OTP"
5. Check your email inbox (and spam folder)

### Test 2: Verify Console
Check the backend console for:
```
[OTP] Sent to user@example.com: 123456
```

### Test 3: Check Email Errors
If email fails, you'll see:
```
Email sending failed: [error details]
```

## Troubleshooting

### Gmail: "Less secure app access"
- Gmail no longer supports this
- You MUST use App Password (see Step 2 above)

### "Invalid login" error
- Double-check your email and app password
- Make sure 2FA is enabled for Gmail
- Remove any spaces from the app password

### Email not received
1. Check spam/junk folder
2. Verify email address is correct
3. Check backend console for errors
4. Try with a different email provider

### "Connection timeout"
- Check your internet connection
- Verify SMTP settings
- Try a different SMTP port (465 for secure, 587 for TLS)

## Security Best Practices

### Production Deployment
1. Never commit `.env` file to version control
2. Add `.env` to `.gitignore`
3. Use environment variables on your hosting platform
4. Rotate app passwords regularly
5. Use a dedicated email account for the app

### .gitignore Entry
Add this to your `.gitignore`:
```
.env
.env.local
.env.production
```

## Email Template Customization

To customize the OTP email, edit `server/index.js` around line 240:

```javascript
await transporter.sendMail({
    from: process.env.EMAIL_USER || 'Stock Manager <noreply@stockmanager.com>',
    to: email,
    subject: 'Your OTP for Stock Manager Login',
    html: `
        <!-- Your custom HTML template here -->
    `
});
```

## Rate Limiting (Recommended for Production)

To prevent abuse, implement rate limiting:

```javascript
// Install: npm install express-rate-limit
const rateLimit = require('express-rate-limit');

const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many OTP requests, please try again later'
});

app.post('/api/send-otp', otpLimiter, async (req, res) => {
    // ... existing code
});
```

## Support

For additional help:
- Check the main documentation: `COMPLETE_FIX_SUMMARY.md`
- Review nodemailer docs: https://nodemailer.com/
- Gmail App Passwords: https://support.google.com/accounts/answer/185833

---

**Last Updated**: November 23, 2025
