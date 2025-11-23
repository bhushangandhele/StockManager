# PDF Download Troubleshooting Guide

## If PDF Download is Not Working

### Quick Checks

1. **Check Browser Console**
   - Open Developer Tools (F12)
   - Go to Console tab
   - Look for any error messages when clicking Download

2. **Check Browser Download Settings**
   - Ensure downloads are not blocked
   - Check if browser is asking for download permission
   - Look in browser's download folder

3. **Verify Dependencies**
   Run in terminal:
   ```bash
   npm install
   ```
   This ensures jspdf and jspdf-autotable are properly installed.

### Common Issues and Solutions

#### Issue 1: "Cannot find module 'jspdf'"
**Solution**: Install dependencies
```bash
npm install jspdf jspdf-autotable
```

#### Issue 2: PDF downloads but is blank/corrupted
**Possible causes**:
- Invoice data is incomplete
- Missing required fields in invoice object

**Solution**: Check that invoice has all required fields:
- invoiceNumber
- date
- items (array with at least one item)
- subtotal, taxTotal, discountTotal, total

#### Issue 3: Download button doesn't respond
**Check**:
1. Is there a JavaScript error in console?
2. Is the invoice object being passed correctly?

**Debug**: Add console.log in handleDownload:
```typescript
const handleDownload = (invoice: any) => {
    console.log('Downloading invoice:', invoice);
    const sellerInfo = {
        storeName: user?.storeName || 'My Store',
        address: '123 Business Street, City - 400001',
        phone: '+91 98765 43210',
        email: 'contact@yourstore.com',
        gstin: '27AABCU9603R1ZM'
    };
    generateInvoicePDF(invoice, sellerInfo);
};
```

#### Issue 4: TypeScript errors
**Solution**: The code is already properly typed. If you see TypeScript errors:
1. Restart the development server
2. Clear TypeScript cache: Delete `node_modules/.vite` folder
3. Run `npm run dev` again

### Testing the PDF Download

1. **Create a test invoice**:
   - Go to Invoices → Create New Invoice
   - Add a customer name
   - Add at least one item
   - Save the invoice

2. **Download the PDF**:
   - Find the invoice in the list
   - Click the Download icon (green on hover)
   - OR click View (eye icon) and then Download PDF button

3. **Verify PDF content**:
   - PDF should include:
     - Store name and details in header
     - Invoice number and date
     - Customer name
     - Items table with quantities, prices, tax
     - Totals section
     - Amount in words
     - Terms & conditions
     - Signature section

### Advanced Debugging

If the issue persists, check the browser's Network tab:
1. Open DevTools → Network tab
2. Click Download
3. Look for any failed requests
4. Check if there are CORS errors

### File Locations

- PDF Generator: `src/utils/pdfGenerator.ts`
- Download Handler: `src/pages/InvoicesPage.tsx` (handleDownload function)
- Invoice Type: `src/types/index.ts`

### Still Not Working?

If none of the above solutions work:
1. Check if the app is running in development mode (`npm run dev`)
2. Try a different browser
3. Check if there are any browser extensions blocking downloads
4. Look for errors in the terminal where `npm run dev` is running

## Expected Behavior

When working correctly:
1. Click Download button
2. Browser shows download progress
3. PDF file is saved to Downloads folder
4. File name format: `Invoice_INV-[timestamp].pdf`
5. PDF opens showing formatted invoice with all details
