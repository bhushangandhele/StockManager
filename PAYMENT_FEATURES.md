# Payment & QR Code Features

## Feature Overview
The invoice system now supports advanced payment features including multiple payment modes and automatic UPI QR code generation.

## 1. Payment Mode Selection
*   **New Dropdown**: When creating an invoice, you can now select the **Payment Mode**:
    *   Cash
    *   UPI
    *   Bank Transfer
    *   Cheque
    *   Credit
*   **PDF Reflection**: The selected payment mode is clearly displayed on the generated invoice PDF.

## 2. Automatic UPI QR Code
*   **Dynamic Generation**: If you have saved your **UPI ID** in the Settings page, every invoice will automatically include a unique QR code.
*   **Smart Payment**: Scanning the QR code with any UPI app (GPay, PhonePe, Paytm) will automatically:
    *   Fill in your Store Name as the payee.
    *   Fill in the **Exact Invoice Amount**.
    *   Add the **Invoice Number** in the transaction note.
*   **Professional Look**: The QR code is neatly embedded in the invoice footer area.

## How to Enable QR Codes
1.  Go to **Settings**.
2.  Enter your **UPI ID** (e.g., `yourname@upi`).
3.  Save Settings.
4.  Create a new invoice. The QR code will appear automatically!

## Technical Details
*   **UPI Standard**: Uses the standard `upi://pay` schema.
*   **QR Generation**: Uses a high-reliability API to generate the QR image on the fly.
*   **PDF Integration**: The QR code is embedded as a high-quality image in the PDF.
