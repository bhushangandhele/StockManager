import { useState, useEffect, FormEvent } from 'react';
import { Plus, Search, Edit2, Trash2, Phone, Mail, X } from 'lucide-react';
import { useCustomersStore } from '../store/useCustomersStore';
import { useInvoicesStore } from '../store/useInvoicesStore';
import { Customer } from '../types';
import { ConfirmationModal } from '../components/ConfirmationModal';

export const CustomersPage = () => {
    const { customers, deleteCustomer, addCustomer, updateCustomer } = useCustomersStore();
    const { invoices } = useInvoicesStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewInvoicesCustomer, setViewInvoicesCustomer] = useState<Customer | null>(null);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [search, setSearch] = useState('');

    // Delete Confirmation State
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );

    const getCustomerTotalPurchase = (customerId: string) => {
        return invoices
            .filter(inv => inv.customerId === customerId)
            .reduce((sum, inv) => sum + inv.total, 0);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            deleteCustomer(deleteId);
            setDeleteId(null);
        }
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingCustomer(null);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                <button
                    onClick={handleAddNew}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    Add New Customer
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search customers by name or phone..."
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
                                <th className="px-6 py-3">Customer Name</th>
                                <th className="px-6 py-3">Contact Info</th>
                                <th className="px-6 py-3 text-right">Total Purchase</th>
                                <th className="px-6 py-3 text-right">Balance</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        No customers found. Add your first customer to get started.
                                    </td>
                                </tr>
                            ) : (
                                filteredCustomers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-3">
                                            <div
                                                className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                                                onClick={() => setViewInvoicesCustomer(customer)}
                                            >
                                                {customer.name}
                                            </div>
                                            {customer.gstin && (
                                                <div className="text-xs text-gray-500 mt-0.5">GSTIN: {customer.gstin}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="flex flex-col gap-1 text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} /> {customer.phone}
                                                </div>
                                                {customer.email && (
                                                    <div className="flex items-center gap-2">
                                                        <Mail size={14} /> {customer.email}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 text-right font-medium text-gray-900">
                                            ₹{getCustomerTotalPurchase(customer.id).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <span className={customer.balance > 0 ? 'text-emerald-600 font-medium' : customer.balance < 0 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                                                ₹{Math.abs(customer.balance).toFixed(2)} {customer.balance > 0 ? ' (Cr)' : customer.balance < 0 ? ' (Dr)' : ''}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(customer)}
                                                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(customer.id)}
                                                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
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

            {isModalOpen && (
                <CustomerModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    customer={editingCustomer}
                    onSave={(customer: Partial<Customer>) => {
                        if (editingCustomer) {
                            updateCustomer(editingCustomer.id, customer);
                        } else {
                            addCustomer({ ...customer, id: crypto.randomUUID(), balance: 0 } as Customer);
                        }
                        setIsModalOpen(false);
                    }}
                />
            )}

            {viewInvoicesCustomer && (
                <CustomerInvoicesModal
                    isOpen={!!viewInvoicesCustomer}
                    onClose={() => setViewInvoicesCustomer(null)}
                    customer={viewInvoicesCustomer}
                    invoices={invoices.filter(inv => inv.customerId === viewInvoicesCustomer.id)}
                />
            )}

            <ConfirmationModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Customer"
                message="Are you sure you want to delete this customer? This action cannot be undone."
                confirmText="Delete Customer"
            />
        </div>
    );
};

const CustomerInvoicesModal = ({ isOpen, onClose, customer, invoices }: any) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Invoices - {customer.name}</h2>
                        <p className="text-sm text-gray-500">Total Purchase: ₹{invoices.reduce((sum: number, inv: any) => sum + inv.total, 0).toFixed(2)}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600 font-medium">
                                <tr>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Invoice No</th>
                                    <th className="px-4 py-3 text-right">Amount</th>
                                    <th className="px-4 py-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {invoices.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                            No invoices found for this customer.
                                        </td>
                                    </tr>
                                ) : (
                                    invoices.map((invoice: any) => (
                                        <tr key={invoice.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 text-gray-600">{new Date(invoice.date).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 font-medium text-gray-900">{invoice.invoiceNumber}</td>
                                            <td className="px-4 py-3 text-right font-medium">₹{invoice.total.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                                                    invoice.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-red-100 text-red-700'
                                                    }`}>
                                                    {invoice.status.toUpperCase()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CustomerModal = ({ isOpen, onClose, customer, onSave }: any) => {
    const [formData, setFormData] = useState<Partial<Customer>>({
        name: '',
        phone: '',
        email: '',
        address: '',
        gstin: '',
        balance: 0
    });

    useEffect(() => {
        if (customer) {
            setFormData(customer);
        } else {
            setFormData({
                name: '',
                phone: '',
                email: '',
                address: '',
                gstin: '',
                balance: 0
            });
        }
    }, [customer]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">
                        {customer ? 'Edit Customer' : 'Add Customer'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optional)</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN (Optional)</label>
                        <input
                            type="text"
                            value={formData.gstin}
                            onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Opening Balance</label>
                        <input
                            type="number"
                            value={formData.balance}
                            onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Positive for Credit (You owe), Negative for Debit (They owe)</p>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Save Customer
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
