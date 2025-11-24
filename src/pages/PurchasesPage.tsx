import { useState } from 'react';
import { Plus, Search, Eye, Edit2, Trash2, X, TrendingUp } from 'lucide-react';
import { usePurchasesStore, Purchase } from '../store';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ConfirmationModal } from '../components/ConfirmationModal';

export const PurchasesPage = () => {
    const { purchases, deletePurchase } = usePurchasesStore();
    const [search, setSearch] = useState('');
    const [viewPurchase, setViewPurchase] = useState<Purchase | null>(null);
    const navigate = useNavigate();

    // Delete Confirmation State
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const filteredPurchases = purchases.filter(p =>
        p.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
        p.supplierId?.toLowerCase().includes(search.toLowerCase())
    );

    const totalInvestment = purchases.reduce((sum, p) => sum + (Number(p.total) || 0), 0);

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (deleteId) {
            await deletePurchase(deleteId);
            toast.success('Purchase deleted successfully');
            setDeleteId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
                <Link
                    to="/purchases/new"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    New Purchase
                </Link>
            </div>

            {/* Total Investment Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 w-full sm:w-1/3">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Total Investment</h3>
                        <p className="text-3xl font-bold text-gray-900 mt-2">₹{totalInvestment.toFixed(2)}</p>
                        <p className="text-xs text-gray-500 mt-1">Total value of all purchases</p>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <TrendingUp className="text-blue-600" size={24} />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by bill number or supplier..."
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
                                <th className="px-6 py-3">Bill No</th>
                                <th className="px-6 py-3">Supplier</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                                <th className="px-6 py-3 text-center">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredPurchases.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                        No purchases found. Record your first purchase.
                                    </td>
                                </tr>
                            ) : (
                                filteredPurchases.map((purchase) => (
                                    <tr key={purchase.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-3 text-gray-600">{purchase.date ? new Date(purchase.date).toLocaleDateString() : '-'}</td>
                                        <td className="px-6 py-3 font-medium text-gray-900">{purchase.invoiceNumber}</td>
                                        <td className="px-6 py-3 text-gray-900">
                                            {purchase.supplierId || '-'}
                                        </td>
                                        <td className="px-6 py-3 text-right font-medium">₹{(Number(purchase.total) || 0).toFixed(2)}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${purchase.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                                                purchase.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                {purchase.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => setViewPurchase(purchase)}
                                                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/purchases/edit/${purchase.id}`)}
                                                    className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(purchase.id)}
                                                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                                    title="Delete"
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

            {/* View Purchase Modal */}
            {viewPurchase && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900">Purchase Details</h2>
                            <button onClick={() => setViewPurchase(null)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Bill Number</p>
                                    <p className="font-medium">{viewPurchase.invoiceNumber}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Date</p>
                                    <p className="font-medium">{new Date(viewPurchase.date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Supplier</p>
                                    <p className="font-medium">{viewPurchase.supplierId}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className="font-medium capitalize">{viewPurchase.status}</p>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-medium mb-3">Items</h3>
                                <div className="border rounded-lg overflow-hidden">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-2">Item</th>
                                                <th className="px-4 py-2 text-right">Qty</th>
                                                <th className="px-4 py-2 text-right">Price</th>
                                                <th className="px-4 py-2 text-right">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {viewPurchase.items.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td className="px-4 py-2">{item.name}</td>
                                                    <td className="px-4 py-2 text-right">{item.quantity}</td>
                                                    <td className="px-4 py-2 text-right">₹{item.unitPrice}</td>
                                                    <td className="px-4 py-2 text-right">₹{item.total.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="flex justify-end space-y-2">
                                <div className="w-48">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Subtotal:</span>
                                        <span>₹{viewPurchase.subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Tax:</span>
                                        <span>₹{viewPurchase.taxTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t">
                                        <span>Total:</span>
                                        <span>₹{viewPurchase.total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmationModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Purchase"
                message="Are you sure you want to delete this purchase? This action cannot be undone."
                confirmText="Delete Purchase"
            />
        </div>
    );
};
