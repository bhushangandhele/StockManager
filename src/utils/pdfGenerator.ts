import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice } from '../types';

interface SellerInfo {
    storeName: string;
    address?: string;
    phone?: string;
    email?: string;
    gstin?: string;
    bankName?: string;
    accountNumber?: string;
    ifsc?: string;
    upiId?: string;
}

/**
 * Generates a professional GST-compliant invoice PDF in A4 format
 * Based on standard Indian invoice format with detailed tax breakdown
 */
export const generateInvoicePDF = async (invoice: Invoice, sellerInfo: SellerInfo) => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 12;
    const contentWidth = pageWidth - (2 * margin);

    // Professional color scheme
    const primaryColor: [number, number, number] = [0, 51, 102]; // Dark blue
    const borderColor: [number, number, number] = [100, 100, 100]; // Gray
    // const accentColor: [number, number, number] = [0, 102, 204]; // Medium blue (Unused)
    // const lightBg: [number, number, number] = [245, 245, 245]; // Light gray (Unused)

    let yPos = margin;

    // ===== BORDER =====
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.5);
    doc.rect(margin, margin, contentWidth, pageHeight - 2 * margin);

    // ===== HEADER =====
    yPos = margin + 8;

    // Company Name
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text(sellerInfo.storeName.toUpperCase(), pageWidth / 2, yPos, { align: 'center' });

    yPos += 6;

    // Company Details
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    if (sellerInfo.address) {
        doc.text(sellerInfo.address, pageWidth / 2, yPos, { align: 'center' });
        yPos += 4;
    }

    const contactLine = [];
    if (sellerInfo.phone) contactLine.push(`Mobile: ${sellerInfo.phone}`);
    if (sellerInfo.email) contactLine.push(`Email: ${sellerInfo.email}`);
    if (contactLine.length > 0) {
        doc.text(contactLine.join(' | '), pageWidth / 2, yPos, { align: 'center' });
        yPos += 4;
    }

    if (sellerInfo.gstin) {
        doc.setFont('helvetica', 'bold');
        doc.text(`GSTIN: ${sellerInfo.gstin}`, pageWidth / 2, yPos, { align: 'center' });
        yPos += 2;
    }

    // Horizontal line
    yPos += 3;
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.8);
    doc.line(margin + 5, yPos, pageWidth - margin - 5, yPos);

    yPos += 6;

    // TAX INVOICE heading
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('TAX INVOICE', pageWidth / 2, yPos, { align: 'center' });

    yPos += 8;

    // ===== INVOICE DETAILS BOX =====
    const boxStartY = yPos;
    const leftBoxWidth = contentWidth * 0.5;
    const rightBoxWidth = contentWidth * 0.5;

    // Draw boxes
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.3);

    // Left box
    doc.rect(margin, boxStartY, leftBoxWidth, 35);
    // Right box
    doc.rect(margin + leftBoxWidth, boxStartY, rightBoxWidth, 35);

    // Left box content - Invoice Details
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    let leftY = boxStartY + 6;
    const leftX = margin + 3;

    doc.text('Invoice No:', leftX, leftY);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoiceNumber, leftX + 25, leftY);

    leftY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Invoice Date:', leftX, leftY);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }), leftX + 25, leftY);

    leftY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Payment Mode:', leftX, leftY);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.paymentMode || (invoice.status === 'paid' ? 'Cash/Online' : 'Credit'), leftX + 25, leftY);

    leftY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Status:', leftX, leftY);
    doc.setFont('helvetica', 'bold');

    // Status with color
    if (invoice.status === 'paid') {
        doc.setTextColor(0, 128, 0); // Green
        doc.text('PAID', leftX + 25, leftY);
    } else if (invoice.status === 'pending') {
        doc.setTextColor(255, 140, 0); // Orange
        doc.text('PENDING', leftX + 25, leftY);
    } else {
        doc.setTextColor(255, 0, 0); // Red
        doc.text(invoice.status.toUpperCase(), leftX + 25, leftY);
    }
    doc.setTextColor(0, 0, 0);

    // Right box content - Customer Details
    const rightX = margin + leftBoxWidth + 3;
    let rightY = boxStartY + 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', rightX, rightY);

    rightY += 6;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    const customerName = invoice.customerName || 'Walk-in Customer';
    doc.text(customerName, rightX, rightY);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    yPos = boxStartY + 35 + 8;

    // ===== ITEMS TABLE =====
    const tableColumns = [
        { header: 'Sr.', dataKey: 'sr' },
        { header: 'Item Description', dataKey: 'description' },
        { header: 'HSN', dataKey: 'hsn' },
        { header: 'Qty', dataKey: 'qty' },
        { header: 'Rate', dataKey: 'rate' },
        { header: 'Amount', dataKey: 'amount' },
        { header: 'Disc', dataKey: 'disc' },
        { header: 'Tax%', dataKey: 'tax' },
        { header: 'Total', dataKey: 'total' }
    ];

    const tableData = invoice.items.map((item, index) => ({
        sr: (index + 1).toString(),
        description: item.name,
        hsn: '-',
        qty: item.quantity.toString(),
        rate: item.unitPrice.toFixed(2),
        amount: (item.quantity * item.unitPrice).toFixed(2),
        disc: item.discount ? item.discount.toFixed(2) : '-',
        tax: item.taxRate.toString() + '%',
        total: item.total.toFixed(2)
    }));

    autoTable(doc, {
        startY: yPos,
        columns: tableColumns,
        body: tableData,
        theme: 'grid',
        headStyles: {
            fillColor: [245, 245, 245],
            textColor: [0, 0, 0],
            fontSize: 8,
            fontStyle: 'bold',
            halign: 'center',
            lineWidth: 0.3,
            lineColor: borderColor
        },
        bodyStyles: {
            fontSize: 8,
            cellPadding: 2,
            lineWidth: 0.3,
            lineColor: borderColor
        },
        columnStyles: {
            sr: { cellWidth: 12, halign: 'center' },
            description: { cellWidth: 50 },
            hsn: { cellWidth: 15, halign: 'center' },
            qty: { cellWidth: 15, halign: 'center' },
            rate: { cellWidth: 20, halign: 'right' },
            amount: { cellWidth: 22, halign: 'right' },
            disc: { cellWidth: 15, halign: 'right' },
            tax: { cellWidth: 15, halign: 'center' },
            total: { cellWidth: 22, halign: 'right', fontStyle: 'bold' }
        },
        margin: { left: margin, right: margin },
        didDrawPage: () => {
            // Add border around table
            doc.setDrawColor(...borderColor);
            doc.setLineWidth(0.3);
        }
    });

    const finalY = (doc as any).lastAutoTable.finalY;
    yPos = finalY;

    // ===== TOTALS SECTION =====
    const totalsBoxY = yPos;
    const totalsBoxHeight = 50;
    const totalsBoxWidth = 70;
    const totalsBoxX = pageWidth - margin - totalsBoxWidth;

    // Draw totals box
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.3);
    doc.rect(totalsBoxX, totalsBoxY, totalsBoxWidth, totalsBoxHeight);

    // Totals content
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    let totalY = totalsBoxY + 6;
    const totalLabelX = totalsBoxX + 3;
    const totalValueX = pageWidth - margin - 3;

    // Subtotal
    doc.text('Subtotal:', totalLabelX, totalY);
    doc.text('Rs. ' + invoice.subtotal.toFixed(2), totalValueX, totalY, { align: 'right' });

    totalY += 6;
    // Tax breakdown
    const cgst = invoice.taxTotal / 2;
    const sgst = invoice.taxTotal / 2;

    doc.text('CGST:', totalLabelX, totalY);
    doc.text('Rs. ' + cgst.toFixed(2), totalValueX, totalY, { align: 'right' });

    totalY += 6;
    doc.text('SGST:', totalLabelX, totalY);
    doc.text('Rs. ' + sgst.toFixed(2), totalValueX, totalY, { align: 'right' });

    totalY += 6;
    // Discount
    if (invoice.discountTotal > 0) {
        doc.text('Discount:', totalLabelX, totalY);
        doc.text('- Rs. ' + invoice.discountTotal.toFixed(2), totalValueX, totalY, { align: 'right' });
        totalY += 6;
    }

    // Line separator
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.5);
    doc.line(totalsBoxX + 2, totalY - 2, pageWidth - margin - 2, totalY - 2);

    totalY += 5;
    // Grand Total
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Grand Total:', totalLabelX, totalY);
    doc.setTextColor(...primaryColor);
    doc.text('Rs. ' + invoice.total.toFixed(2), totalValueX, totalY, { align: 'right' });
    doc.setTextColor(0, 0, 0);

    // ===== AMOUNT IN WORDS =====
    const wordsY = totalsBoxY + 6;
    const wordsX = margin + 3;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Amount in Words:', wordsX, wordsY);

    doc.setFont('helvetica', 'normal');
    const amountInWords = numberToWords(invoice.total);
    const wordsText = `${amountInWords} Rupees Only`;

    // Split text if too long
    const maxWidth = totalsBoxX - wordsX - 5;
    const splitWords = doc.splitTextToSize(wordsText, maxWidth);
    doc.text(splitWords, wordsX, wordsY + 5);

    // ===== BANK DETAILS (Optional) =====
    const bankY = totalsBoxY + totalsBoxHeight + 8;
    let currentY = bankY;

    if (sellerInfo.bankName || sellerInfo.accountNumber || sellerInfo.ifsc) {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('Bank Details:', margin + 3, currentY);

        doc.setFont('helvetica', 'normal');
        currentY += 4;

        if (sellerInfo.bankName) {
            doc.text(`Bank Name: ${sellerInfo.bankName}`, margin + 3, currentY);
            currentY += 4;
        }
        if (sellerInfo.accountNumber) {
            doc.text(`A/C No: ${sellerInfo.accountNumber}`, margin + 3, currentY);
            currentY += 4;
        }
        if (sellerInfo.ifsc) {
            doc.text(`IFSC: ${sellerInfo.ifsc}`, margin + 3, currentY);
            currentY += 4;
        }
    }

    // ===== UPI QR CODE =====
    if (sellerInfo.upiId) {
        try {
            const upiUrl = `upi://pay?pa=${sellerInfo.upiId}&pn=${encodeURIComponent(sellerInfo.storeName)}&am=${invoice.total.toFixed(2)}&tn=${invoice.invoiceNumber}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(upiUrl)}`;

            // Load image
            const qrImage = await loadImage(qrUrl);

            // Position QR code to the right of bank details
            const qrSize = 25;
            const qrX = pageWidth - margin - qrSize - 10;
            const qrY = bankY;

            doc.addImage(qrImage, 'PNG', qrX, qrY, qrSize, qrSize);

            doc.setFontSize(7);
            doc.text('Scan to Pay', qrX + qrSize / 2, qrY + qrSize + 3, { align: 'center' });
        } catch (error) {
            console.error('Failed to generate QR code:', error);
        }
    }

    // ===== TERMS & CONDITIONS =====
    const termsY = currentY + 8;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Terms & Conditions:', margin + 3, termsY);

    doc.setFont('helvetica', 'normal');
    doc.text('1. Goods once sold will not be taken back', margin + 5, termsY + 4);
    doc.text('2. Subject to local jurisdiction', margin + 5, termsY + 8);
    doc.text('3. Payment due within 30 days', margin + 5, termsY + 12);

    // ===== SIGNATURE =====
    const signY = pageHeight - margin - 25;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('For ' + sellerInfo.storeName, pageWidth - margin - 50, signY);

    // Signature line
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.line(pageWidth - margin - 50, signY + 12, pageWidth - margin - 5, signY + 12);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Authorized Signatory', pageWidth - margin - 50, signY + 16);

    // ===== FOOTER =====
    const footerY = pageHeight - margin - 8;
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('This is a computer generated invoice', pageWidth / 2, footerY, { align: 'center' });
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, footerY + 3, { align: 'center' });

    // Save PDF
    doc.save(`Invoice_${invoice.invoiceNumber}.pdf`);
};

// Helper function to convert number to words (Indian numbering system)
function numberToWords(num: number): string {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

    if (num === 0) return 'Zero';

    const crores = Math.floor(num / 10000000);
    const lakhs = Math.floor((num % 10000000) / 100000);
    const thousands = Math.floor((num % 100000) / 1000);
    const hundreds = Math.floor((num % 1000) / 100);
    const remainder = Math.floor(num % 100);

    let words = '';

    if (crores > 0) {
        words += (crores < 10 ? ones[crores] : (crores < 20 ? teens[crores - 10] : tens[Math.floor(crores / 10)] + ' ' + ones[crores % 10])) + ' Crore ';
    }
    if (lakhs > 0) {
        words += (lakhs < 10 ? ones[lakhs] : (lakhs < 20 ? teens[lakhs - 10] : tens[Math.floor(lakhs / 10)] + ' ' + ones[lakhs % 10])) + ' Lakh ';
    }
    if (thousands > 0) {
        words += (thousands < 10 ? ones[thousands] : (thousands < 20 ? teens[thousands - 10] : tens[Math.floor(thousands / 10)] + ' ' + ones[thousands % 10])) + ' Thousand ';
    }
    if (hundreds > 0) {
        words += ones[hundreds] + ' Hundred ';
    }
    if (remainder > 0) {
        if (remainder < 10) {
            words += ones[remainder];
        } else if (remainder < 20) {
            words += teens[remainder - 10];
        } else {
            words += tens[Math.floor(remainder / 10)] + ' ' + ones[remainder % 10];
        }
    }

    return words.trim();
}

// Helper to load image
const loadImage = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = url;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/png'));
            } else {
                reject(new Error('Failed to get canvas context'));
            }
        };
        img.onerror = (e) => reject(e);
    });
};
