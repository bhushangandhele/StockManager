# Data Persistence Update (Cross-Browser Support)

## Major Architecture Change
I have migrated the application from using **Local Storage** (browser-only) to a **Centralized Database** (SQLite via Node.js Server).

## What This Means for You
1.  **Cross-Browser Access**: You can now open the app in Chrome, Firefox, Edge, or Incognito mode, and your data will be the same everywhere.
2.  **Data Safety**: Your data is stored in a file (`server/database.sqlite`) on your computer, not just in the browser's temporary cache.
3.  **Real Backend**: The application now behaves like a professional software with a proper backend API.

## Technical Details
*   **Backend**: Updated `server/index.js` to include full CRUD (Create, Read, Update, Delete) operations for Items, Invoices, Customers, and Expenses.
*   **Database**: Added tables for Customers and Expenses, and updated the Invoices table schema.
*   **Frontend**: Rewrote all state management stores (`useItemsStore`, `useInvoicesStore`, etc.) to communicate with the server instead of saving to local storage.
*   **Synchronization**: The app automatically fetches the latest data from the server when you log in.

## Instructions
*   **Restart Server**: You likely need to restart your backend server for the changes to take effect.
    *   Close the terminal running the server.
    *   Run `START_BACKEND.bat` again.
*   **Refresh App**: Refresh the browser page to load the new code.
