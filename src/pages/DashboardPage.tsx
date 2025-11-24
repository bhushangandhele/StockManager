import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoicesStore, useItemsStore, useExpensesStore } from '../store';
import { TrendingUp, AlertTriangle, Users, Wallet, Filter } from 'lucide-react';

type DateFilter = 'today' | 'week' | 'month' | 'custom';

export const DashboardPage = () => {
    const navigate = useNavigate();
    const { invoices } = useInvoicesStore();
    const { items } = useItemsStore();
    const { expenses } = useExpensesStore();

    const [filter, setFilter] = useState<DateFilter>('today');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    // Filter Logic
    const isDateInRange = (dateStr: string) => {
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today

        const checkDate = new Date(dateStr); // Normalize to comparable format

        switch (filter) {
            case 'today':
                return dateStr === new Date().toISOString().split('T')[0];
            case 'week': {
                const weekAgo = new Date();
                weekAgo.setDate(today.getDate() - 7);
                return checkDate >= weekAgo && checkDate <= today;
            }
            case 'month': {
                const monthAgo = new Date();
                monthAgo.setMonth(today.getMonth() - 1);
                return checkDate >= monthAgo && checkDate <= today;
            }
            case 'custom': {
                if (!customStart || !customEnd) return true;
                const start = new Date(customStart);
                const end = new Date(customEnd);
                end.setHours(23, 59, 59, 999);
                return checkDate >= start && checkDate <= end;
            }
            default:
                return true;
        }
    };

    const filteredInvoices = invoices.filter(inv => isDateInRange(inv.date));
    const filteredExpenses = expenses.filter(exp => isDateInRange(exp.date));

    // 1. Calculate Totals based on Filter
    const totalSales = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);

    // Pending Receivables (from filtered invoices)
    const pendingInvoicesAmount = filteredInvoices
        .filter(inv => inv.status === 'pending' || inv.status === 'overdue')
        .reduce((sum, inv) => sum + inv.total, 0);

    const lowStockCount = items.filter(i => i.stock <= i.lowStockAlert).length;

    // Calculate Profit
    // Profit = (Sales - Tax) - COGS - Expenses
    const totalRevenueNoTax = filteredInvoices.reduce((sum, inv) => sum + inv.subtotal - inv.discountTotal, 0);

    const totalCOGS = filteredInvoices.reduce((sum, inv) => {
        const invoiceCost = inv.items.reduce((isum, iItem) => {
            const product = items.find(p => p.id === iItem.itemId);
            const cost = product ? product.purchasePrice : 0;
            return isum + (cost * iItem.quantity);
        }, 0);
        return sum + invoiceCost;
    }, 0);

    const totalExpensesAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalProfit = totalRevenueNoTax - totalCOGS - totalExpensesAmount;

    // 2. Prepare Chart Data
    const getChartDays = () => {
        if (filter === 'today') return 1;
        if (filter === 'week') return 7;
        if (filter === 'month') return 30;
        if (filter === 'custom' && customStart && customEnd) {
            const diffTime = Math.abs(new Date(customEnd).getTime() - new Date(customStart).getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays + 1;
        }
        return 7;
    };

    const chartDays = getChartDays();
    const chartData = Array.from({ length: chartDays }, (_, i) => {
        const d = new Date();
        if (filter === 'custom' && customEnd) {
            d.setTime(new Date(customEnd).getTime());
        }
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const sales = invoices
            .filter(inv => inv.date === dateStr)
            .reduce((sum, inv) => sum + inv.total, 0);

        const expense = expenses
            .filter(exp => exp.date === dateStr)
            .reduce((sum, exp) => sum + exp.amount, 0);

        return { date: dateStr, sales, expense };
    }).reverse();

    const getFilterLabel = () => {
        switch (filter) {
            case 'today': return '(Today)';
            case 'week': return '(Last 7 Days)';
            case 'month': return '(Last 30 Days)';
            case 'custom': return '(Custom Range)';
            default: return '';
        }
    };

    return (
        <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200 gap-4">
                <div className="flex items-center gap-2">
                    <Filter className="text-gray-500" size={20} />
                    <span className="font-medium text-gray-700">Filter Dashboard:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setFilter('today')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'today' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Today
                    </button>
                    <button
                        onClick={() => setFilter('week')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'week' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Last 7 Days
                    </button>
                    <button
                        onClick={() => setFilter('month')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'month' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Last 30 Days
                    </button>
                    <button
                        onClick={() => setFilter('custom')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'custom' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Custom
                    </button>
                </div>

                {filter === 'custom' && (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                        <input
                            type="date"
                            value={customStart}
                            onChange={(e) => setCustomStart(e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded-md text-sm"
                        />
                        <span className="text-gray-400">-</span>
                        <input
                            type="date"
                            value={customEnd}
                            onChange={(e) => setCustomEnd(e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded-md text-sm"
                        />
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Sales {getFilterLabel()}</h3>
                            <p className="text-3xl font-bold text-gray-900 mt-2">₹{totalSales.toFixed(2)}</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <TrendingUp className="text-blue-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Profit {getFilterLabel()}</h3>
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
                            <p className="text-xs text-gray-500 mt-1">From selected period</p>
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
                        <p className="text-sm text-gray-500">Sales vs Expenses {getFilterLabel()}</p>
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
    if (data.length === 0) return <div className="flex items-center justify-center h-full text-gray-400">No data available for this period</div>;

    const height = 300;
    const width = 800; // Viewport width
    const padding = 40;

    const maxVal = Math.max(...data.map(d => Math.max(d.sales, d.expense)), 100) * 1.2; // Add 20% headroom

    // Helper to map values to coordinates
    const getX = (index: number) => padding + (index * (width - 2 * padding)) / (data.length > 1 ? data.length - 1 : 1);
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

                {/* Sales Area */}
                <path d={salesArea} fill="url(#salesGradient)" />
                {/* Expense Area */}
                <path d={expenseArea} fill="url(#expenseGradient)" />

                {/* Sales Line */}
                <path d={`M ${salesPoints}`} fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {/* Expense Line */}
                <path d={`M ${expensePoints}`} fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Data Points */}
                {data.map((d, i) => (
                    <g key={i}>
                        <circle cx={getX(i)} cy={getY(d.sales)} r="4" fill="#10B981" stroke="white" strokeWidth="2" />
                        <circle cx={getX(i)} cy={getY(d.expense)} r="4" fill="#EF4444" stroke="white" strokeWidth="2" />
                    </g>
                ))}
            </svg>
        </div>
    );
}
