# Dynamic Owner Details Implementation

## Feature Overview
The invoice PDF now dynamically pulls all owner/store details from the application settings. This means you can configure your store information once in the Settings page, and it will appear on every invoice you generate.

## What's Dynamic Now?
The following fields are no longer hardcoded and will reflect your settings:

1.  **Store Information**:
    *   Store Name
    *   Full Address (Street, City, State, Pincode)
    *   Phone Number
    *   Email Address

2.  **Tax Information**:
    *   GSTIN

3.  **Bank Details**:
    *   Bank Name
    *   Account Number
    *   IFSC Code

## How to Use
1.  Go to the **Settings** page in the application.
2.  Fill in your store details (Address, GSTIN, Bank info, etc.).
3.  Click **Save Settings**.
4.  Go to **Invoices** and download any invoice PDF.
5.  The PDF will now show your specific details!

## Technical Changes
*   **`src/utils/pdfGenerator.ts`**: Updated to accept optional bank details and render them conditionally. Fixed layout for terms and amount in words.
*   **`src/pages/InvoicesPage.tsx`**: Updated `handleDownload` to read `storeSettings` from `localStorage` and pass them to the PDF generator.
*   **`src/context/AuthContext.tsx`**: Updated `User` type definition to support these fields (for future backend integration).

## Fallback Behavior
If you haven't saved any settings yet, the system will use safe defaults (like "My Store" or placeholder text) so the invoice generation never fails.
