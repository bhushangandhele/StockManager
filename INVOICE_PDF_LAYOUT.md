# Vyapar-Style Invoice PDF - Visual Layout

## Invoice Structure (A4 Format - 210mm x 297mm)

```
┌─────────────────────────────────────────────────────────────────┐
│  ████████████████████████ HEADER (Blue) ████████████████████████│
│  █  YOUR STORE NAME                          TAX INVOICE      █ │
│  █  123 Business Street, City - 400001                        █ │
│  █  Ph: +91 98765 43210 | Email: contact@yourstore.com        █ │
│  ████████████████████████████████████████████████████████████████│
│                                                                  │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐│
│  │ Invoice Details (Gray BG)│  │ Customer Details (Gray BG)   ││
│  │                          │  │                              ││
│  │ Invoice No: INV-12345    │  │ Bill To:                     ││
│  │ Invoice Date: 22-Nov-2025│  │ Customer Name                ││
│  │ Payment Status: PENDING  │  │                              ││
│  │ GSTIN: 27AABCU9603R1ZM   │  │                              ││
│  └──────────────────────────┘  └──────────────────────────────┘│
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ # │ Item Description │ Qty │ Rate  │Tax%│Disc.│ Amount   │ │
│  ├───┼──────────────────┼─────┼───────┼────┼─────┼──────────┤ │
│  │ 1 │ LED Bulb 9W      │  10 │ 50.00 │ 18%│  -  │  590.00  │ │
│  │ 2 │ Wire 2.5mm       │  50 │ 12.00 │ 18%│10.00│  698.00  │ │
│  │ 3 │ Switch Board     │   5 │150.00 │ 18%│  -  │  885.00  │ │
│  └───┴──────────────────┴─────┴───────┴────┴─────┴──────────┘ │
│                                                                  │
│  Amount in Words:                      ┌────────────────────┐  │
│  Two Thousand One Hundred Seventy      │ Subtotal: 2000.00  │  │
│  Three Rupees Only                     │ Tax:       360.00  │  │
│                                         │ Discount:   10.00  │  │
│  ┌─────────────────────────────────┐   ├────────────────────┤  │
│  │ ⚠ Payment Pending - Please pay  │   │ Grand Total:       │  │
│  │   by due date                   │   │ ₹2,173.00          │  │
│  └─────────────────────────────────┘   └────────────────────┘  │
│                                                                  │
│  Terms & Conditions:                                            │
│  1. Goods once sold will not be taken back or exchanged         │
│  2. All disputes subject to local jurisdiction only             │
│  3. Payment due within 30 days from the date of invoice         │
│  4. Interest @ 18% p.a. will be charged on delayed payments     │
│                                                                  │
│                                                                  │
│                                          For YOUR STORE NAME    │
│                                          ___________________    │
│                                          Authorized Signatory   │
│                                                                  │
│  ████████████████████████ FOOTER (Blue) ████████████████████████│
│  █         Thank you for your business!                       █ │
│  █  This is a computer-generated invoice | Generated on:     █ │
│  █  22-11-2025 17:12:44                                       █ │
│  ████████████████████████████████████████████████████████████████│
└─────────────────────────────────────────────────────────────────┘
```

## Color Scheme

### Primary Colors
- **Header/Footer**: Professional Blue (#2980B9)
- **Text**: Dark Gray-Blue (#34495E)
- **Background**: Light Gray (#ECF0F1)

### Status Colors
- **Paid**: Green (#27AE60)
- **Pending**: Orange (#F39C12)
- **Overdue**: Red (#E74C3C)

### Accents
- **Payment Warning Box**: Light Yellow (#FFF3CD)
- **Table Stripes**: Very Light Gray (#FAFAFA)

## Key Features

### 1. Professional Header
- Full-width blue bar
- Company name in large, bold text
- "TAX INVOICE" prominently displayed
- Contact details included

### 2. Two-Column Info Section
- **Left**: Invoice metadata (number, date, status, GSTIN)
- **Right**: Customer information
- Light gray background for distinction

### 3. Payment Status Badge
- Color-coded for quick recognition
- Bold text
- Positioned in invoice details box

### 4. Items Table
- Striped rows for readability
- Blue header matching brand
- 7 columns: #, Description, Qty, Rate, Tax%, Discount, Amount
- Right-aligned numbers
- Bold amounts

### 5. Totals Section
- Bordered box on right side
- Clear breakdown of charges
- Grand total in large, bold blue text
- Professional separator line

### 6. Amount in Words
- Indian numbering system (Crores, Lakhs, Thousands)
- Italic font for distinction
- "Rupees Only" suffix

### 7. Payment Reminder (Conditional)
- Only shows for pending invoices
- Yellow background for attention
- Warning icon (⚠)
- Clear message

### 8. Terms & Conditions
- 4 standard terms
- Small but readable font
- Numbered list
- Professional language

### 9. Signature Section
- "For [Company Name]" header
- Signature line
- "Authorized Signatory" label
- Right-aligned

### 10. Footer
- Full-width blue bar
- Thank you message
- Computer-generated note
- Timestamp

## Comparison with Vyapar App

| Feature | Vyapar App | Our Implementation |
|---------|------------|-------------------|
| A4 Format | ✅ | ✅ |
| Professional Header | ✅ | ✅ |
| Two-Column Layout | ✅ | ✅ |
| Payment Status | ✅ | ✅ (Color-coded) |
| GST Compliance | ✅ | ✅ |
| Itemized Table | ✅ | ✅ (Striped) |
| Tax Breakdown | ✅ | ✅ |
| Amount in Words | ✅ | ✅ (Indian format) |
| Terms & Conditions | ✅ | ✅ (4 terms) |
| Signature Section | ✅ | ✅ |
| Professional Footer | ✅ | ✅ |
| Payment Reminder | ✅ | ✅ (Conditional) |
| Color Coding | ✅ | ✅ (Enhanced) |

## Print Specifications

- **Paper Size**: A4 (210mm x 297mm)
- **Orientation**: Portrait
- **Margins**: 15mm all sides
- **DPI**: 72 (PDF standard)
- **Color Mode**: RGB
- **Font**: Helvetica (built-in PDF font)

## File Output

- **Format**: PDF
- **Filename**: `Invoice_[InvoiceNumber].pdf`
- **Example**: `Invoice_INV-1732275764123.pdf`
- **Size**: Typically 50-100 KB
- **Compatibility**: All PDF readers

## Usage in App

1. Create invoice in app
2. Click download button (green icon)
3. PDF generates instantly
4. Browser downloads file
5. Ready to print or email

## Benefits

1. **Professional Appearance**: Looks like it came from accounting software
2. **GST Compliant**: Includes all required tax information
3. **Print Ready**: Perfect A4 size for printing
4. **Client Ready**: Can be sent directly to customers
5. **Clear Status**: Payment status is immediately visible
6. **Easy to Read**: Striped table and good spacing
7. **Complete Information**: All necessary details included
8. **Branded**: Company name and details prominent
