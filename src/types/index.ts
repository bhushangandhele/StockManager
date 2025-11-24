export interface Item {
    id: string;
    name: string;
    sku: string;
    description?: string;
    hsn?: string;
    unit: string;
    purchasePrice: number;
    salePrice: number;
    taxRate: number;
    stock: number;
    lowStockAlert: number;
    category?: string;
}

export interface Customer {
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    gstin?: string;
    balance: number; // +ve for receivable, -ve for payable
}

export interface InvoiceItem {
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    discount: number;
    total: number;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    customerId: string;
    customerName?: string;
    date: string;
    dueDate?: string;
    items: InvoiceItem[];
    subtotal: number;
    taxTotal: number;
    discountTotal: number;
    total: number;
    status: 'paid' | 'pending' | 'partial' | 'overdue';
    paymentMode?: string;
    notes?: string;
}

export interface Expense {
    id: string;
    date: string;
    category: string;
    amount: number;
    paidTo?: string;
    note?: string;
}

export interface Purchase extends Invoice {
    supplierId?: string;
    supplierName?: string;
}

