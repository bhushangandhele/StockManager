import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useInvoicesStore, useItemsStore, useCustomersStore } from '../store';
import { useAuth } from '../context/AuthContext';
import { InvoiceItem } from '../types';

export const InvoiceEditor = () => {
    const navigate = useNavigate();
    const { addInvoice } = useInvoicesStore();
    const { items, addItem } = useItemsStore();
    const { customers, addCustomer } = useCustomersStore();
    const { user } = useAuth();

    const [, setCustomerId] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [invoiceStatus, setInvoiceStatus] = useState<'paid' | 'pending'>('pending');
    const [paymentMode, setPaymentMode] = useState('Cash');
    const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);

    // Item search states
    const [searchTerm, setSearchTerm] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);

    // Quick add item modal with quantity
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [quickAddName, setQuickAddName] = useState('');
    const [quickAddQty, setQuickAddQty] = useState<number | string>('');
    const [quickAddPrice, setQuickAddPrice] = useState<number | string>('');
    const [quickAddTax, setQuickAddTax] = useState(18);

    // New Customer Modal State
    const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
    const [newCustomerPhone, setNewCustomerPhone] = useState('');
    const [newCustomerEmail, setNewCustomerEmail] = useState('');
    const [newCustomerAddress, setNewCustomerAddress] = useState('');
    const [customerError, setCustomerError] = useState('');

    // Electrical and Hardware parts suggestions
    const itemSuggestions = [
        // Electrical Items
        'LED Bulb', 'CFL Bulb', 'Tube Light', 'Switch', 'Socket', 'Wire', 'Cable',
        'MCB', 'RCCB', 'Distribution Board', 'Fan', 'Ceiling Fan', 'Exhaust Fan',
        'Regulator', 'Dimmer', 'Extension Board', 'Plug', 'Holder', 'Connector',
        'Junction Box', 'Conduit Pipe', 'Electrical Tape', 'Wire Connector',
        'Switchboard', 'Modular Switch', 'Bell Push', 'Indicator', 'Fuse',

        // Hardware Items
        'Screw', 'Bolt', 'Nut', 'Washer', 'Nail', 'Rivet', 'Anchor',
        'Hinge', 'Door Handle', 'Lock', 'Padlock', 'Latch', 'Tower Bolt',
        'Drawer Slide', 'Cabinet Handle', 'Knob', 'Pull Handle',
        'Drill Bit', 'Saw Blade', 'Sandpaper', 'Adhesive', 'Glue',
        'Tape Measure', 'Level', 'Plier', 'Screwdriver', 'Wrench',
        'Hammer', 'Chisel', 'File', 'Clamp', 'Vice',
        'Paint Brush', 'Roller', 'Tray', 'Putty', 'Primer',
        'Wood Screw', 'Machine Screw', 'Self-Tapping Screw', 'Drywall Screw',
        'Angle Bracket', 'L Bracket', 'T Bracket', 'Flat Bracket',
        'Chain', 'Rope', 'Hook', 'Eye Bolt', 'Carabiner'
    ];

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredSuggestions = itemSuggestions.filter(s =>
        s.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const taxTotal = invoiceItems.reduce((sum, item) => sum + ((item.quantity * item.unitPrice) * (item.taxRate / 100)), 0);
    const discountTotal = invoiceItems.reduce((sum, item) => sum + (item.discount || 0), 0);
    const total = subtotal + taxTotal - discountTotal;

    const handleSelectItem = (item: any, qty: number = 1) => {
        const newItem: InvoiceItem = {
            itemId: item.id,
            name: item.name,
            quantity: qty,
            unitPrice: item.salePrice,
            taxRate: item.taxRate || 0,
            discount: 0,
            total: item.salePrice * qty * (1 + (item.taxRate || 0) / 100)
        };

        setInvoiceItems([...invoiceItems, newItem]);
        setSearchTerm('');
        setShowSuggestions(false);
        searchRef.current?.focus();
    };

    const handleQuickAddItem = async () => {
        if (!quickAddName.trim()) return;

        const qty = parseFloat(quickAddQty as any) || 1;
        const price = parseFloat(quickAddPrice as any) || 0;

        const newItemId = crypto.randomUUID();
        const newItem = {
            id: newItemId,
            name: quickAddName,
            sku: '',
            unit: 'pcs',
            purchasePrice: price,
            salePrice: price,
            stock: qty,
            lowStockAlert: 5,
            taxRate: quickAddTax
        };

        await addItem(newItem);

        const invoiceItem: InvoiceItem = {
            itemId: newItemId,
            name: quickAddName,
            quantity: qty,
            unitPrice: price,
            taxRate: quickAddTax,
            discount: 0,
            total: price * qty * (1 + quickAddTax / 100)
        };

        setInvoiceItems([...invoiceItems, invoiceItem]);
        setShowQuickAdd(false);
        setQuickAddName('');
        setQuickAddQty('');
        setQuickAddPrice('');
        setQuickAddTax(18);
        setSearchTerm('');
    };

    const updateLineItem = (index: number, field: keyof InvoiceItem, value: any) => {
        const newItems = [...invoiceItems];
        const item = { ...newItems[index], [field]: value };

        item.total = (item.quantity * item.unitPrice) * (1 + item.taxRate / 100) - (item.discount || 0);
        newItems[index] = item;
        setInvoiceItems(newItems);
    };

    const removeLineItem = (index: number) => {
        const newItems = [...invoiceItems];
        newItems.splice(index, 1);
        setInvoiceItems(newItems);
    };

    const handleCreateCustomer = async () => {
        // Validation
        if (!newCustomerPhone) {
            setCustomerError('Phone number is required');
            return;
        }
        if (!/^\d{10}$/.test(newCustomerPhone)) {
            setCustomerError('Please enter a valid 10-digit phone number');
            return;
        }

        const newCustomerId = crypto.randomUUID();
        const newCustomer = {
            id: newCustomerId,
            name: customerName,
            phone: newCustomerPhone,
            email: newCustomerEmail,
            address: newCustomerAddress,
            balance: 0
        };
        await addCustomer(newCustomer);
        setCustomerId(newCustomerId);
        setShowNewCustomerModal(false);
        setCustomerError('');

        // Proceed to save invoice
        await saveInvoice(newCustomerId, customerName);
    };

    const saveInvoice = async (finalCustomerId: string, finalCustomerName: string) => {
        const invoice = {
            id: crypto.randomUUID(),
            invoiceNumber: `INV-${Date.now()}`,
            customerId: finalCustomerId,
            customerName: finalCustomerName,
            date,
            items: invoiceItems,
            subtotal,
            taxTotal,
            discountTotal,
            total,
            status: invoiceStatus,
            paymentMode
        };

        await addInvoice(invoice);
        toast.success('Invoice saved successfully');
        navigate('/invoices');
    };

    const handleSave = () => {
        if (!customerName) {
            toast.error('Please select or enter a customer name');
            return;
        }

        if (invoiceItems.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        // Check if customer exists
        const existingCustomer = customers.find(c => c.name.toLowerCase() === customerName.toLowerCase());

        if (existingCustomer) {
            saveInvoice(existingCustomer.id, existingCustomer.name);
        } else {
            // Trigger new customer modal
            setShowNewCustomerModal(true);
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                searchRef.current?.focus();
            }
            if (e.key === 'Escape') {
                setShowSuggestions(false);
                setShowQuickAdd(false);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate('/invoices')} className="text-gray-500 hover:text-gray-700">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Create New Invoice</h1>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
                {/* Customer Selection */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                        <input
                            type="text"
                            list="customers-list"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            value={customerName}
                            onChange={(e) => {
                                setCustomerName(e.target.value);
                                const customer = customers.find(c => c.name.toLowerCase() === e.target.value.toLowerCase());
                                setCustomerId(customer?.id || '');
                            }}
                            placeholder="Enter customer name or select from list"
                        />
                        <datalist id="customers-list">
                            {customers.map(c => (
                                <option key={c.id} value={c.name} />
                            ))}
                        </datalist>
                        <p className="text-xs text-gray-500 mt-1">Type a name to auto-create a new customer</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Date</label>
                        <input
                            type="date"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
                        <select
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            value={invoiceStatus}
                            onChange={(e) => setInvoiceStatus(e.target.value as 'paid' | 'pending')}
                        >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                        <select
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            value={paymentMode}
                            onChange={(e) => setPaymentMode(e.target.value)}
                        >
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="Cheque">Cheque</option>
                            <option value="Credit">Credit</option>
                        </select>
                    </div>
                </div>

                {/* Store Info */}
                <div className="border-t pt-4">
                    <div className="text-sm text-gray-600">
                        <span className="font-medium">Store:</span> {user?.storeName || 'My Store'}
                    </div>
                </div>

                {/* Smart Item Search */}
                <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Add Items <span className="text-gray-400 text-xs">(Press Ctrl+K to focus)</span>
                    </label>
                    <input
                        ref={searchRef}
                        type="text"
                        placeholder="Search items by name or SKU..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-lg"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setShowSuggestions(e.target.value.length > 0);
                        }}
                        onFocus={() => searchTerm && setShowSuggestions(true)}
                    />

                    {/* Suggestions Dropdown */}
                    {showSuggestions && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                            {filteredItems.length > 0 && (
                                <div>
                                    <div className="px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500">YOUR ITEMS</div>
                                    {filteredItems.map((item) => (
                                        <button
                                            key={item.id}
                                            className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100"
                                            onClick={() => handleSelectItem(item)}
                                        >
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <div className="font-medium text-gray-900">{item.name}</div>
                                                    <div className="text-sm text-gray-500">
                                                        Stock: {item.stock} | Price: ₹{item.salePrice}
                                                    </div>
                                                </div>
                                                <div className="text-blue-600 text-sm font-medium">+ Add</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {filteredSuggestions.length > 0 && (
                                <div>
                                    <div className="px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500">SUGGESTED ITEMS (ELECTRICAL & HARDWARE)</div>
                                    {filteredSuggestions.slice(0, 5).map((suggestion) => (
                                        <button
                                            key={suggestion}
                                            className="w-full px-4 py-3 text-left hover:bg-green-50 border-b border-gray-100"
                                            onClick={() => {
                                                setQuickAddName(suggestion);
                                                setShowQuickAdd(true);
                                                setShowSuggestions(false);
                                            }}
                                        >
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <div className="font-medium text-gray-900">{suggestion}</div>
                                                    <div className="text-sm text-green-600">Click to add to inventory</div>
                                                </div>
                                                <Plus size={16} className="text-green-600" />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {filteredItems.length === 0 && (
                                <button
                                    className="w-full px-4 py-3 text-left hover:bg-green-50 border-b border-gray-100"
                                    onClick={() => {
                                        setQuickAddName(searchTerm);
                                        setShowQuickAdd(true);
                                        setShowSuggestions(false);
                                    }}
                                >
                                    <div className="flex items-center gap-2 text-green-600">
                                        <Plus size={20} />
                                        <span className="font-medium">Add "{searchTerm}" as new item</span>
                                    </div>
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Invoice Items Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Qty</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tax %</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Discount</th>
                                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Total</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {invoiceItems.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{item.name}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            className="w-20 px-2 py-1 border border-gray-300 rounded"
                                            value={item.quantity || ''}
                                            onChange={(e) => updateLineItem(index, 'quantity', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                            min="1"
                                            placeholder="Qty"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            className="w-24 px-2 py-1 border border-gray-300 rounded"
                                            value={item.unitPrice || ''}
                                            onChange={(e) => updateLineItem(index, 'unitPrice', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                            min="0"
                                            step="0.01"
                                            placeholder="Price"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            className="w-16 px-2 py-1 border border-gray-300 rounded"
                                            value={item.taxRate || ''}
                                            onChange={(e) => updateLineItem(index, 'taxRate', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                            min="0"
                                            max="100"
                                            placeholder="Tax%"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            className="w-20 px-2 py-1 border border-gray-300 rounded"
                                            value={item.discount || ''}
                                            onChange={(e) => updateLineItem(index, 'discount', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                            min="0"
                                            placeholder="Disc"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium">₹{item.total.toFixed(2)}</td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => removeLineItem(index)}
                                            className="text-red-600 hover:text-red-700"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                    <div className="w-80 space-y-2">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Tax Total</span>
                            <span>₹{taxTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Discount</span>
                            <span>- ₹{discountTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
                            <span>Grand Total</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                    <button
                        onClick={() => navigate('/invoices')}
                        className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                        <Save size={20} />
                        Save Invoice
                    </button>
                </div>
            </div>

            {/* Quick Add Item Modal with Quantity */}
            {showQuickAdd && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[500px]">
                        <h3 className="text-lg font-bold mb-4">Quick Add Item</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={quickAddName}
                                    onChange={(e) => setQuickAddName(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                    <input
                                        type="number"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        value={quickAddQty}
                                        onChange={(e) => setQuickAddQty(e.target.value)}
                                        min="1"
                                        placeholder="Enter quantity"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                                    <input
                                        type="number"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        value={quickAddPrice}
                                        onChange={(e) => setQuickAddPrice(e.target.value)}
                                        min="0"
                                        step="0.01"
                                        placeholder="Enter price"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={quickAddTax}
                                    onChange={(e) => setQuickAddTax(parseInt(e.target.value))}
                                >
                                    <option value="0">0% (No Tax)</option>
                                    <option value="5">5% (GST)</option>
                                    <option value="12">12% (GST)</option>
                                    <option value="18">18% (GST)</option>
                                    <option value="28">28% (GST)</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <button
                                onClick={() => setShowQuickAdd(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleQuickAddItem}
                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                Add Item
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* New Customer Modal */}
            {showNewCustomerModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[500px]">
                        <h3 className="text-lg font-bold mb-4">Add New Customer</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Adding details for <span className="font-bold">{customerName}</span>
                        </p>

                        {customerError && (
                            <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm mb-4">
                                {customerError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
                                <input
                                    type="tel"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={newCustomerPhone}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                        setNewCustomerPhone(val);
                                    }}
                                    placeholder="Enter 10-digit mobile number"
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optional)</label>
                                <input
                                    type="email"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={newCustomerEmail}
                                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                                    placeholder="Enter email address"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address (Optional)</label>
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={newCustomerAddress}
                                    onChange={(e) => setNewCustomerAddress(e.target.value)}
                                    placeholder="Enter address"
                                    rows={2}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowNewCustomerModal(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateCustomer}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Save & Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
