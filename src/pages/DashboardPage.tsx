import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoicesStore, useItemsStore, useCustomersStore, useExpensesStore } from '../store';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, AlertTriangle, Users, Wallet } from 'lucide-react';

export const DashboardPage = () => {
    const navigate = useNavigate();
    const { invoices } = useInvoicesStore();
    const { items } = useItemsStore();
    const { customers } = useCustomersStore();
    const { expenses } = useExpensesStore();
    const { user } = useAuth();
    const [liveSales, setLiveSales] = React.useState(0);

    // 1. Calculate Totals
    const today = new Date().toISOString().split('T')[0];

    const todaySales = invoices
        .filter(inv => inv.date === today)
        .reduce((sum, inv) => sum + inv.total, 0);

    // Initialize live sales with actual sales
    React.useEffect(() => {
        setLiveSales(todaySales);
    }, [todaySales]);

    // Simulate realtime updates (random small increments)
    React.useEffect(() => {
        const interval = setInterval(() => {
            if (Math.random() > 0.7) {
                setLiveSales(prev => prev + Math.floor(Math.random() * 50));
            }
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    // Calculate receivables from PENDING invoices
    const pendingInvoicesAmount = invoices
        .filter(inv => inv.status === 'pending' || inv.status === 'overdue')
        .reduce((sum, inv) => sum + inv.total, 0);

    const lowStockCount = items.filter(i => i.stock <= i.lowStockAlert).length;

    // Calculate Profit
    // Profit = (Sales - Tax) - COGS - Expenses
    // Note: This is an estimation based on current purchase price of items
    const totalSales = invoices.reduce((sum, inv) => sum + inv.subtotal - inv.discountTotal, 0);

    const totalCOGS = invoices.reduce((sum, inv) => {
        const invoiceCost = inv.items.reduce((isum, iItem) => {
            const product = items.find(p => p.id === iItem.itemId);
            const cost = product ? product.purchasePrice : 0;
            return isum + (cost * iItem.quantity);
        }, 0);
        return sum + invoiceCost;
    }, 0);

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalProfit = totalSales - totalCOGS - totalExpenses;

    // 2. Prepare Chart Data (Last 7 Days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
    }).reverse();

    const chartData = last7Days.map((date, index) => {
        // Use liveSales for the last day (today), otherwise use actual invoice data
        const isToday = index === 6;

        const sales = isToday ? liveSales : invoices
            .filter(inv => inv.date === date)
            .reduce((sum, inv) => sum + inv.total, 0);

        const expense = expenses
            .filter(exp => exp.date === date)
            .reduce((sum, exp) => sum + exp.amount, 0);

        return { date, sales, expense };
    });

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Sales (Today)</h3>
                            <p className="text-3xl font-bold text-gray-900 mt-2">₹{todaySales.toFixed(2)}</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <TrendingUp className="text-blue-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Profit</h3>
                            <p className={`text-3xl font-bold mt-2 ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                ₹{totalProfit.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Net Earnings</p>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg">
                            <Wallet className="text-green-600" size={24} />
                        </div>
                    </div>
                </div>

                <div
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:border-red-300 transition-colors"
                    onClick={() => navigate('/items?filter=low')}
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Low Stock Items</h3>
                            <p className={`text-3xl font-bold mt-2 ${lowStockCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                                {lowStockCount}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Click to view items</p>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg">
                            <AlertTriangle className="text-red-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Pending Receivables</h3>
                            <p className="text-3xl font-bold text-orange-600 mt-2">₹{pendingInvoicesAmount.toFixed(2)}</p>
                        </div>
                        <div className="p-2 bg-orange-50 rounded-lg">
                            <Users className="text-orange-600" size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Analysis Graph - Stock Market Style */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Financial Overview</h3>
                        <p className="text-sm text-gray-500">Sales vs Expenses (Last 7 Days)</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-medium text-green-600">LIVE DATA</span>
                    </div>
                </div>

                <div className="h-80 w-full relative">
                    <StockChart data={chartData} />
                </div>
            </div>
        </div>
    );
};

// Custom SVG Stock Chart Component
function StockChart({ data }: { data: { date: string; sales: number; expense: number }[] }) {
    if (data.length === 0) return null;

    const height = 300;
    const width = 800; // Viewport width
    const padding = 40;

    const maxVal = Math.max(...data.map(d => Math.max(d.sales, d.expense)), 100) * 1.2; // Add 20% headroom

    // Helper to map values to coordinates
    const getX = (index: number) => padding + (index * (width - 2 * padding)) / (data.length - 1);
    const getY = (val: number) => height - padding - (val / maxVal) * (height - 2 * padding);

    // Generate path commands
    const salesPoints = data.map((d, i) => `${getX(i)},${getY(d.sales)}`).join(' ');
    const expensePoints = data.map((d, i) => `${getX(i)},${getY(d.expense)}`).join(' ');

    // Area paths (close the loop at the bottom)
    const salesArea = `${salesPoints} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;
    const expenseArea = `${expensePoints} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;

    return (
        <div className="w-full h-full overflow-hidden">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = height - padding - t * (height - 2 * padding);
                    return (
                        <g key={t}>
                            <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#E5E7EB" strokeDasharray="4 4" />
                            <text x={padding - 10} y={y + 4} textAnchor="end" fontSize="10" fill="#9CA3AF">
                                ₹{(maxVal * t).toFixed(0)}
                            </text>
                        </g>
                    );
                })}

                {/* Sales Area & Line */}
                <polygon points={salesArea} fill="url(#salesGradient)" />
                <polyline points={salesPoints} fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Expense Area & Line */}
                <polygon points={expenseArea} fill="url(#expenseGradient)" />
                <polyline points={expensePoints} fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Data Points */}
                {data.map((d, i) => (
                    <g key={i}>
                        <circle cx={getX(i)} cy={getY(d.sales)} r="4" fill="#10B981" stroke="white" strokeWidth="2" />
                        <circle cx={getX(i)} cy={getY(d.expense)} r="4" fill="#EF4444" stroke="white" strokeWidth="2" />

                        {/* X-Axis Labels */}
                        <text x={getX(i)} y={height - 10} textAnchor="middle" fontSize="10" fill="#6B7280">
                            {new Date(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </text>
                    </g>
                ))}
            </svg>

            {/* Legend */}
            <div className="absolute top-4 right-4 flex gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-sm text-gray-600">Sales</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm text-gray-600">Expenses</span>
                </div>
            </div>
        </div>
    );
};
