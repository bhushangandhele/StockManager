# GST Invoice PDF - Detailed Layout Reference

## Complete Invoice Structure

```
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║                    YOUR STORE NAME                                ║
║              123 Business Street, City - 400001                   ║
║        Mobile: +91 98765 43210 | Email: contact@store.com        ║
║                   GSTIN: 27AABCU9603R1ZM                         ║
║                                                                   ║
║═══════════════════════════════════════════════════════════════════║
║                                                                   ║
║                        TAX INVOICE                                ║
║                                                                   ║
╠═══════════════════════════════╦═══════════════════════════════════╣
║  Invoice Details              ║  Customer Details                 ║
║                               ║                                   ║
║  Invoice No: INV-1234567      ║  Bill To:                        ║
║  Invoice Date: 22/11/2025     ║  Customer Name                   ║
║  Payment Mode: Cash/Online    ║                                  ║
║  Status: PAID                 ║                                  ║
║                               ║                                   ║
╠═══╦═══════════════╦═══╦═══╦═══════╦════════╦══════╦═════╦════════╣
║Sr.║ Item Desc     ║HSN║Qty║ Rate  ║ Amount ║ Disc ║Tax% ║ Total  ║
╠═══╬═══════════════╬═══╬═══╬═══════╬════════╬══════╬═════╬════════╣
║ 1 ║ LED Bulb 9W   ║ - ║ 10║  50.00║  500.00║  -   ║ 18% ║ 590.00 ║
╠═══╬═══════════════╬═══╬═══╬═══════╬════════╬══════╬═════╬════════╣
║ 2 ║ Wire 2.5mm    ║ - ║ 50║  12.00║  600.00║10.00 ║ 18% ║ 698.00 ║
╠═══╬═══════════════╬═══╬═══╬═══════╬════════╬══════╬═════╬════════╣
║ 3 ║ Switch Board  ║ - ║  5║ 150.00║  750.00║  -   ║ 18% ║ 885.00 ║
╠═══╩═══════════════╩═══╩═══╩═══════╩════════╩══════╩═════╩════════╣
║                                                                   ║
║  Amount in Words:                      ╔════════════════════════╗║
║  Two Thousand One Hundred              ║  Subtotal:  2,000.00   ║║
║  Seventy Three Rupees Only             ║  CGST:        86.50    ║║
║                                        ║  SGST:        86.50    ║║
║  Bank Details:                         ║  Discount:    10.00    ║║
║  Bank Name: [Your Bank Name]           ╠════════════════════════╣║
║  A/C No: [Account Number]              ║  Grand Total:          ║║
║  IFSC: [IFSC Code]                     ║  ₹ 2,173.00            ║║
║                                        ╚════════════════════════╝║
║                                                                   ║
║  Terms & Conditions:                                             ║
║  1. Goods once sold will not be taken back                       ║
║  2. Subject to local jurisdiction                                ║
║  3. Payment due within 30 days                                   ║
║                                                                   ║
║                                                                   ║
║                                                                   ║
║                                      For YOUR STORE NAME          ║
║                                                                   ║
║                                      _______________________      ║
║                                      Authorized Signatory         ║
║                                                                   ║
║                                                                   ║
║          This is a computer generated invoice                    ║
║          Generated on: 22-11-2025 17:36:32                       ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
```

## Section-by-Section Breakdown

### 1. Header (Top Section)
```
┌─────────────────────────────────────────┐
│        YOUR STORE NAME (20pt Bold)      │
│   Address Line (9pt Normal)             │
│   Contact Details (9pt Normal)          │
│   GSTIN: XXXXXXXXX (9pt Bold)           │
│─────────────────────────────────────────│
│      TAX INVOICE (14pt Bold)            │
└─────────────────────────────────────────┘
```
- **Font**: Helvetica
- **Alignment**: Center
- **Colors**: Dark Blue (#003366)
- **Spacing**: 4mm between lines

### 2. Invoice & Customer Details (Two Boxes)
```
┌──────────────────────┬──────────────────────┐
│ Invoice Details      │ Customer Details     │
│                      │                      │
│ Invoice No: XXX      │ Bill To:             │
│ Date: DD/MM/YYYY     │ Customer Name        │
│ Payment Mode: XXX    │                      │
│ Status: PAID/PENDING │                      │
└──────────────────────┴──────────────────────┘
```
- **Box Height**: 35mm
- **Border**: 0.3mm gray
- **Font Size**: 9pt
- **Label**: Bold, Value: Normal

### 3. Items Table (9 Columns)
```
┌────┬──────────────┬─────┬─────┬───────┬────────┬──────┬─────┬────────┐
│ Sr │ Description  │ HSN │ Qty │ Rate  │ Amount │ Disc │Tax% │ Total  │
├────┼──────────────┼─────┼─────┼───────┼────────┼──────┼─────┼────────┤
│  1 │ Item Name    │  -  │ 10  │ 50.00 │ 500.00 │  -   │ 18% │ 590.00 │
└────┴──────────────┴─────┴─────┴───────┴────────┴──────┴─────┴────────┘
```

**Column Widths**:
- Sr: 12mm (center)
- Description: 50mm (left)
- HSN: 15mm (center)
- Qty: 15mm (center)
- Rate: 20mm (right)
- Amount: 22mm (right)
- Disc: 15mm (right)
- Tax%: 15mm (center)
- Total: 22mm (right, bold)

**Styling**:
- Header: Light gray background (#F5F5F5)
- Body: White with grid borders
- Font: 8pt
- Borders: 0.3mm gray

### 4. Totals Box (Right Side)
```
┌────────────────────────┐
│ Subtotal:    2,000.00  │
│ CGST:           86.50  │
│ SGST:           86.50  │
│ Discount:       10.00  │
├────────────────────────┤
│ Grand Total:           │
│ ₹ 2,173.00             │
└────────────────────────┘
```
- **Width**: 70mm
- **Height**: 50mm
- **Position**: Right side
- **Border**: 0.3mm gray
- **Grand Total**: 11pt bold, blue

### 5. Amount in Words (Left Side)
```
Amount in Words:
Two Thousand One Hundred Seventy Three Rupees Only
```
- **Font**: 9pt, Normal
- **Label**: Bold
- **Position**: Left, aligned with totals box
- **Max Width**: Calculated to not overlap totals

### 6. Bank Details
```
Bank Details:
Bank Name: [Your Bank Name]
A/C No: [Account Number]
IFSC: [IFSC Code]
```
- **Font**: 8pt
- **Label**: Bold
- **Values**: Normal
- **Spacing**: 4mm between lines

### 7. Terms & Conditions
```
Terms & Conditions:
1. Goods once sold will not be taken back
2. Subject to local jurisdiction
3. Payment due within 30 days
```
- **Font**: 8pt
- **Label**: Bold
- **Items**: Normal, numbered
- **Spacing**: 4mm between items

### 8. Signature Section
```
                    For YOUR STORE NAME
                    
                    _______________________
                    Authorized Signatory
```
- **Font**: 9pt (name), 8pt (signatory)
- **Position**: Right side
- **Line**: 0.3mm black, 45mm wide
- **Spacing**: 12mm above line, 4mm below

### 9. Footer
```
This is a computer generated invoice
Generated on: 22-11-2025 17:36:32
```
- **Font**: 7pt, Italic
- **Color**: Gray (#646464)
- **Alignment**: Center
- **Position**: Bottom, 8mm from edge

## Color Codes

| Element | Color | Hex Code |
|---------|-------|----------|
| Primary Text | Dark Blue | #003366 |
| Accent | Medium Blue | #0066CC |
| Borders | Gray | #646464 |
| Light Background | Light Gray | #F5F5F5 |
| Status - Paid | Green | #008000 |
| Status - Pending | Orange | #FF8C00 |
| Status - Overdue | Red | #FF0000 |
| Footer Text | Gray | #646464 |

## Measurements

| Element | Measurement |
|---------|-------------|
| Page Size | 210mm × 297mm (A4) |
| Margins | 12mm all sides |
| Content Width | 186mm |
| Content Height | 273mm |
| Header Height | ~35mm |
| Invoice Boxes | 35mm height |
| Totals Box | 70mm × 50mm |
| Footer Height | ~20mm |

## Font Specifications

| Element | Font | Size | Style |
|---------|------|------|-------|
| Company Name | Helvetica | 20pt | Bold |
| TAX INVOICE | Helvetica | 14pt | Bold |
| Section Headers | Helvetica | 9pt | Bold |
| Body Text | Helvetica | 9pt | Normal |
| Table Header | Helvetica | 8pt | Bold |
| Table Body | Helvetica | 8pt | Normal |
| Grand Total | Helvetica | 11pt | Bold |
| Footer | Helvetica | 7pt | Italic |

## Status Indicators

### Paid Status
```
Status: PAID
```
- **Color**: Green (#008000)
- **Font**: Bold
- **Display**: In invoice details box

### Pending Status
```
Status: PENDING
```
- **Color**: Orange (#FF8C00)
- **Font**: Bold
- **Display**: In invoice details box

### Overdue Status
```
Status: OVERDUE
```
- **Color**: Red (#FF0000)
- **Font**: Bold
- **Display**: In invoice details box

## GST Tax Breakdown

The invoice splits tax into CGST and SGST (for intra-state):
```
Total Tax = 173.00
CGST = 173.00 / 2 = 86.50
SGST = 173.00 / 2 = 86.50
```

For inter-state transactions, you would use IGST instead.

## Print Settings

- **Paper**: A4 (210mm × 297mm)
- **Orientation**: Portrait
- **Margins**: 12mm
- **Scale**: 100%
- **Color**: Color (for status indicators)
- **Quality**: High
- **Duplex**: Single-sided

## File Output

- **Format**: PDF
- **Version**: PDF 1.3+
- **Compression**: Standard
- **Fonts**: Embedded (Helvetica)
- **Size**: ~50-100 KB
- **Filename**: `Invoice_[InvoiceNumber].pdf`

## Usage Tips

1. **Printing**: Use "Fit to Page" for best results
2. **Sharing**: PDF is ready to email directly
3. **Archiving**: Filename includes invoice number for easy organization
4. **Editing**: PDF is non-editable (security feature)
5. **Compatibility**: Works with all PDF readers

## Customization Points

You can customize:
- Company name and details (in code)
- Bank details (in code)
- Terms & conditions (in code)
- Colors (change color constants)
- Logo (add image to header)
- HSN codes (add to items)
- Additional fields (modify table structure)
