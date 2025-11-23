import React, { useState } from 'react';
import { Plus, Search, Eye, Download } from 'lucide-react';
import { usePurchasesStore } from '../store/usePurchasesStore';
import { Link } from 'react-router-dom';

export const PurchasesPage = () => {
    const { purchases } = usePurchasesStore();
    const [search, setSearch] = useState('');

    const filteredPurchases = purchases.filter(p =>
        p.invoiceNumber.toLowerCase().includes(search.toLowerCase())
    );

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

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by bill number..."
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
                                        <td className="px-6 py-3 text-gray-600">{new Date(purchase.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-3 font-medium text-gray-900">{purchase.invoiceNumber}</td>
                                        <td className="px-6 py-3 text-gray-900">
                                            Supplier ID: {purchase.supplierId?.slice(0, 8)}...
                                        </td>
                                        <td className="px-6 py-3 text-right font-medium">₹{purchase.total.toFixed(2)}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${purchase.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                                                purchase.status === 'unpaid' ? 'bg-red-100 text-red-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                {purchase.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                                                    <Eye size={18} />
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
        </div>
    );
};
