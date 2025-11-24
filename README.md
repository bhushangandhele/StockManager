# Stock Manager

A comprehensive Stock Management Application built with React, TypeScript, and modern web technologies.

## Features

- **Dashboard**: View sales, profit, expenses, and financial overview with date filtering
- **Items Inventory**: Manage products with stock tracking and low stock alerts
- **Customers**: Track customer information and purchase history
- **Invoices**: Create, view, and manage invoices with PDF generation and UPI payment integration
- **Purchases**: Record and track purchase bills
- **Expenses**: Monitor business expenses by category
- **Settings**: Configure store details, bank information, and UPI details

## Technologies Used

- React 18
- TypeScript
- Vite
- Zustand (State Management)
- React Router
- Tailwind CSS
- jsPDF (PDF Generation)
- Hot Toast (Notifications)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/bhushangandhele/StockManager.git
cd StockManager
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Start the backend server (in a separate terminal):
```bash
node server/index.js
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment to GitHub Pages

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

### Automatic Deployment

1. Push your code to the `main` branch
2. GitHub Actions will automatically build and deploy to GitHub Pages
3. Your app will be available at: `https://bhushangandhele.github.io/StockManager/`

### Manual Deployment

If you prefer to deploy manually:

```bash
# Make the deploy script executable (Unix/Mac)
chmod +x deploy.sh

# Run the deployment script
./deploy.sh
```

Or use the npm script:
```bash
npm run deploy
```

### GitHub Pages Setup

1. Go to your repository settings on GitHub
2. Navigate to **Pages** section
3. Under **Build and deployment**:
   - Source: Deploy from a branch
   - Branch: `gh-pages` / `root`
4. Save and wait for deployment

## Configuration

### Backend Configuration

The app uses an Express.js backend with SQLite database.

#### Local Development

1. Ensure the backend server is running on `http://localhost:5000`:
   ```bash
   npm run server
   # or
   node server/index.js
   ```

2. The backend uses SQLite for data persistence
3. Database location: `server/database.sqlite`

#### Backend Deployment

For production deployment of the backend:

**Quick Start** (Recommended - Render.com):
1. See `DEPLOYMENT_COMPLETE.md` for step-by-step guide
2. Or run: `deploy-backend.bat` (Windows)

**Deployment Options**:
- **Render.com** - Free tier, easiest setup
- **Railway.app** - $5 free credit monthly
- **Heroku** - Requires credit card
- **Vercel** - Serverless option

**Detailed Guides**:
- 📘 `BACKEND_DEPLOYMENT.md` - Platform-specific instructions
- 🚀 `DEPLOYMENT_COMPLETE.md` - Full deployment walkthrough
- 📧 `EMAIL_SETUP_GUIDE.md` - Email configuration for OTP

**Environment Variables**:
Create `.env` file in root:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
NODE_ENV=production
PORT=5000
```

### UPI Payment Integration

To configure UPI payments:

1. Go to **Settings** page
2. Enter your UPI ID in the payment settings section
3. The QR code will be automatically generated for invoices

## Features in Detail

### ConfirmationModal

All delete and critical actions now use a beautiful confirmation modal instead of browser alerts for better UX.

### Dashboard Filtering

- Filter by Today, Last 7 Days, Last 30 Days, or Custom Date Range
- Real-time chart updates based on selected filter
- Dynamic profit calculation

### Invoice Management

- Create professional PDF invoices
- QR code generation for UPI payments
- View, edit, and delete invoices
- Status tracking (Paid/Pending/Overdue)

## Project Structure

```
Stock Management App/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions deployment
├── dist/                       # Build output
├── server/                     # Backend server
│   └── index.js
├── src/
│   ├── components/            # Reusable components
│   │   ├── layout/
│   │   └── ConfirmationModal.tsx
│   ├── context/               # React contexts
│   ├── pages/                 # Page components
│   ├── store/                 # Zustand stores
│   ├── types/                 # TypeScript types
│   ├── utils/                 # Utility functions
│   └── App.tsx
├── deploy.sh                  # Manual deployment script
├── vite.config.ts             # Vite configuration
└── package.json
```

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please create an issue in the GitHub repository.
