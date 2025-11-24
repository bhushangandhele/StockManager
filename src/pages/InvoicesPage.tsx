import { useState, useEffect } from 'react';
import { Plus, Search, Eye, Download, Trash2, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { useInvoicesStore } from '../store';
import { Link } from 'react-router-dom';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { useAuth } from '../context/AuthContext';
import { ConfirmationModal } from '../components/ConfirmationModal';

export const InvoicesPage = () => {
    const { invoices, deleteInvoice, updateInvoice } = useInvoicesStore();
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const [viewInvoice, setViewInvoice] = useState<any>(null);
    const [showQR, setShowQR] = useState(false);
    const [upiId, setUpiId] = useState('');
    const [tempUpiId, setTempUpiId] = useState('');

    // Confirmation State
    const [confirmAction, setConfirmAction] = useState<{
        type: 'delete' | 'status';
        id: string;
        invoiceNumber: string;
        newStatus?: string
    } | null>(null);

    useEffect(() => {
        if (viewInvoice) {
            const settings = JSON.parse(localStorage.getItem('storeSettings') || '{}');
            if (settings.upiId) {
                setUpiId(settings.upiId);
            } else {
                setUpiId('');
            }
        }
    }, [viewInvoice]);

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
        inv.customerName?.toLowerCase().includes(search.toLowerCase())
    );

    const handleDeleteClick = (id: string, invoiceNumber: string) => {
        setConfirmAction({ type: 'delete', id, invoiceNumber });
    };

    const handleStatusChangeClick = (invoice: any) => {
        const newStatus = invoice.status === 'pending' ? 'paid' : 'pending';
        setConfirmAction({
            type: 'status',
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            newStatus
        });
    };

    const handleConfirm = () => {
        if (!confirmAction) return;

        if (confirmAction.type === 'delete') {
            deleteInvoice(confirmAction.id);
            toast.success('Invoice deleted successfully');
        } else if (confirmAction.type === 'status' && confirmAction.newStatus) {
            updateInvoice(confirmAction.id, { status: confirmAction.newStatus as 'paid' | 'pending' | 'partial' | 'overdue' });
            toast.success(`Invoice marked as ${confirmAction.newStatus}`);
        }
        setConfirmAction(null);
    };

    const handleDownload = (invoice: any) => {
        // Get settings from local storage
        const savedSettings = localStorage.getItem('storeSettings');
        const settings = savedSettings ? JSON.parse(savedSettings) : null;

        const sellerInfo = {
            storeName: settings?.storeName || user?.storeName || 'My Store',
            address: settings?.address ? `${settings.address}, ${settings.city || ''} ${settings.state || ''} - ${settings.pincode || ''}` : '123 Business Street, City - 400001',
            phone: settings?.phone || '+91 98765 43210',
            email: settings?.email || 'contact@yourstore.com',
            gstin: settings?.gstin || '27AABCU9603R1ZM',
            bankName: settings?.bankName,
            accountNumber: settings?.accountNumber,
            ifsc: settings?.ifscCode,
            upiId: settings?.upiId
        };
        generateInvoicePDF(invoice, sellerInfo);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
                <Link
                    to="/invoices/new"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    Create New Invoice
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by invoice number or customer name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Invoice No</th>
                                <th className="px-6 py-3">Customer</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                                <th className="px-6 py-3 text-center">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        No invoices found. Create your first invoice to get started.
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-3 text-gray-600">{new Date(invoice.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-3 font-medium text-gray-900">{invoice.invoiceNumber}</td>
                                        <td className="px-6 py-3 text-gray-900">{invoice.customerName || 'Walk-in'}</td>
                                        <td className="px-6 py-3 text-right font-medium">₹{(invoice.total || 0).toFixed(2)}</td>
                                        <td className="px-6 py-3 text-center">
                                            <button
                                                onClick={() => handleStatusChangeClick(invoice)}
                                                className={`px-2 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' :
                                                    invoice.status === 'pending' ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' :
                                                        invoice.status === 'partial' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' :
                                                            'bg-red-100 text-red-700 hover:bg-red-200'
                                                    }`}
                                                title="Click to toggle status"
                                            >
                                                {invoice.status.toUpperCase()}
                                            </button>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => setViewInvoice(invoice)}
                                                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                                    title="View Invoice"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(invoice)}
                                                    className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                                                    title="Download PDF"
                                                >
                                                    <Download size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(invoice.id, invoice.invoiceNumber)}
                                                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                                    title="Delete Invoice"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View Invoice Modal */}
            {viewInvoice && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold">Invoice Details</h2>
                            <button onClick={() => { setViewInvoice(null); setShowQR(false); }} className="text-gray-500 hover:text-gray-700">
                                ✕
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Invoice Header */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <div className="text-sm text-gray-500">Invoice Number</div>
                                    <div className="font-medium">{viewInvoice.invoiceNumber}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">Date</div>
                                    <div className="font-medium">{new Date(viewInvoice.date).toLocaleDateString()}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">Customer</div>
                                    <div className="font-medium">{viewInvoice.customerName || 'Walk-in Customer'}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">Status</div>
                                    <div className="font-medium">{viewInvoice.status.toUpperCase()}</div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div>
                                <h3 className="font-medium mb-2">Items</h3>
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left">Item</th>
                                            <th className="px-3 py-2 text-center">Qty</th>
                                            <th className="px-3 py-2 text-right">Price</th>
                                            <th className="px-3 py-2 text-right">Tax</th>
                                            <th className="px-3 py-2 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {viewInvoice.items.map((item: any, idx: number) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2">{item.name}</td>
                                                <td className="px-3 py-2 text-center">{item.quantity}</td>
                                                <td className="px-3 py-2 text-right">₹{item.unitPrice.toFixed(2)}</td>
                                                <td className="px-3 py-2 text-right">{item.taxRate}%</td>
                                                <td className="px-3 py-2 text-right">₹{item.total.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals */}
                            <div className="border-t pt-4">
                                <div className="flex justify-end">
                                    <div className="w-64 space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Subtotal:</span>
                                            <span>₹{viewInvoice.subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Tax:</span>
                                            <span>₹{viewInvoice.taxTotal.toFixed(2)}</span>
                                        </div>
                                        {viewInvoice.discountTotal > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span>Discount:</span>
                                                <span>- ₹{viewInvoice.discountTotal.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-bold text-lg border-t pt-2">
                                            <span>Grand Total:</span>
                                            <span>₹{viewInvoice.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* QR Code Section */}
                            {showQR && (
                                <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200 animate-in fade-in zoom-in duration-300">
                                    <h3 className="font-bold text-gray-900 mb-2">Scan to Pay</h3>

                                    {!upiId ? (
                                        <div className="flex flex-col items-center gap-2 w-full max-w-xs">
                                            <p className="text-sm text-amber-600">UPI ID is not set. Please add it to generate QR.</p>
                                            <input
                                                type="text"
                                                placeholder="Enter UPI ID (e.g. mobile@upi)"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                value={tempUpiId}
                                                onChange={(e) => setTempUpiId(e.target.value)}
                                            />
                                            <button
                                                onClick={async () => {
                                                    if (!tempUpiId) return toast.error('Please enter a valid UPI ID');

                                                    try {
                                                        // 1. Update Local State
                                                        setUpiId(tempUpiId);

                                                        // 2. Fetch current settings from backend to ensure we don't overwrite other fields
                                                        let currentSettings = {};
                                                        if (user?.id) {
                                                            try {
                                                                const res = await fetch(`http://localhost:5000/api/settings/${user.id}`);
                                                                if (res.ok) {
                                                                    currentSettings = await res.json();
                                                                }
                                                            } catch (err) {
                                                                console.error('Failed to fetch latest settings:', err);
                                                            }
                                                        }

                                                        // 3. Merge with local storage as fallback
                                                        const localSettings = JSON.parse(localStorage.getItem('storeSettings') || '{}');
                                                        const newSettings = {
                                                            ...localSettings,
                                                            ...currentSettings,
                                                            upiId: tempUpiId
                                                        };

                                                        // 4. Update Local Storage
                                                        localStorage.setItem('storeSettings', JSON.stringify(newSettings));

                                                        // 5. Update Backend
                                                        if (user?.id) {
                                                            await fetch(`http://localhost:5000/api/settings/${user.id}`, {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json' },
                                                                body: JSON.stringify(newSettings)
                                                            });
                                                        }

                                                        toast.success('UPI ID set successfully');
                                                    } catch (error) {
                                                        console.error('Failed to update UPI ID:', error);
                                                        toast.error('Failed to save UPI ID to server');
                                                    }
                                                }}
                                                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm w-full hover:bg-blue-700 transition-colors"
                                            >
                                                Set UPI ID & Generate QR
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="bg-white p-2 rounded-lg shadow-sm">
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                                                        `upi://pay?pa=${upiId}&pn=${JSON.parse(localStorage.getItem('storeSettings') || '{}').storeName || user?.storeName || ''}&am=${viewInvoice.total}&tr=${viewInvoice.invoiceNumber}&tn=Invoice Payment`
                                                    )}`}
                                                    alt="UPI QR Code"
                                                    className="w-48 h-48"
                                                />
                                            </div>
                                            <div className="flex items-center gap-2 mt-2">
                                                <p className="text-sm text-gray-500">UPI ID: {upiId}</p>
                                                <button
                                                    onClick={() => {
                                                        setTempUpiId(upiId);
                                                        setUpiId('');
                                                    }}
                                                    className="text-xs text-blue-600 hover:underline font-medium"
                                                >
                                                    Change
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setShowQR(!showQR)}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
                                >
                                    <QrCode size={16} />
                                    {showQR ? 'Hide QR' : 'Show QR Code'}
                                </button>
                                <button
                                    onClick={() => handleDownload(viewInvoice)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                >
                                    <Download size={16} />
                                    Download PDF
                                </button>
                                <button
                                    onClick={() => { setViewInvoice(null); setShowQR(false); }}
                                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmationModal
                isOpen={!!confirmAction}
                onClose={() => setConfirmAction(null)}
                onConfirm={handleConfirm}
                title={confirmAction?.type === 'delete' ? 'Delete Invoice' : 'Update Status'}
                message={confirmAction?.type === 'delete'
                    ? `Are you sure you want to delete invoice ${confirmAction.invoiceNumber}?`
                    : `Are you sure you want to mark invoice ${confirmAction?.invoiceNumber} as ${confirmAction?.newStatus === 'paid' ? 'PAID' : 'PENDING'}?`
                }
                confirmText={confirmAction?.type === 'delete' ? 'Delete' : 'Update'}
                type={confirmAction?.type === 'delete' ? 'danger' : 'warning'}
            />
        </div>
    );
};
