import { create } from 'zustand';

const API_URL = 'http://localhost:5000/api';

export interface Expense {
    id: string;
    category: string;
    amount: number;
    date: string;
    note?: string;
    paidTo?: string;
}

interface ExpensesState {
    expenses: Expense[];
    fetchExpenses: (userId: number) => Promise<void>;
    addExpense: (expense: Expense) => Promise<void>;
    updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
    deleteExpense: (id: string) => Promise<void>;
}

export const useExpensesStore = create<ExpensesState>((set, get) => ({
    expenses: [],
    fetchExpenses: async (userId) => {
        try {
            const res = await fetch(`${API_URL}/expenses/${userId}`);
            if (res.ok) {
                const data = await res.json();
                // Map backend fields to frontend
                const mappedExpenses = data.map((e: any) => ({
                    id: e.id,
                    category: e.category,
                    amount: e.amount,
                    date: e.date,
                    note: e.description, // Map description back to note
                    paidTo: '' // Not stored in DB currently
                }));
                set({ expenses: mappedExpenses });
            }
        } catch (error) {
            console.error('Failed to fetch expenses:', error);
        }
    },
    addExpense: async (expense) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;

            await fetch(`${API_URL}/expenses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: expense.id,
                    description: expense.note || expense.paidTo || 'Expense',
                    amount: expense.amount,
                    category: expense.category,
                    date: expense.date,
                    userId: user.id
                }),
            });
            set((state) => ({ expenses: [...state.expenses, expense] }));
        } catch (error) {
            console.error('Failed to add expense:', error);
        }
    },
    updateExpense: async (id, updatedExpense) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;

            const currentExpense = get().expenses.find(e => e.id === id);
            if (!currentExpense) return;

            const newExpense = { ...currentExpense, ...updatedExpense };

            await fetch(`${API_URL}/expenses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: newExpense.id,
                    description: newExpense.note || newExpense.paidTo || 'Expense',
                    amount: newExpense.amount,
                    category: newExpense.category,
                    date: newExpense.date,
                    userId: user.id
                }),
            });

            set((state) => ({
                expenses: state.expenses.map((e) =>
                    e.id === id ? newExpense : e
                ),
            }));
        } catch (error) {
            console.error('Failed to update expense:', error);
        }
    },
    deleteExpense: async (id) => {
        try {
            await fetch(`${API_URL}/expenses/${id}`, { method: 'DELETE' });
            set((state) => ({
                expenses: state.expenses.filter((e) => e.id !== id),
            }));
        } catch (error) {
            console.error('Failed to delete expense:', error);
        }
    },
}));
