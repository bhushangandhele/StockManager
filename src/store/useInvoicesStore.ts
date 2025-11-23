import { create } from 'zustand';
import { Invoice } from '../types';

const API_URL = 'http://localhost:5000/api';

interface InvoicesState {
    invoices: Invoice[];
    fetchInvoices: (userId: number) => Promise<void>;
    addInvoice: (invoice: Invoice) => Promise<void>;
    updateInvoice: (id: string, invoice: Partial<Invoice>) => Promise<void>;
    deleteInvoice: (id: string) => Promise<void>;
    getInvoice: (id: string) => Invoice | undefined;
}

export const useInvoicesStore = create<InvoicesState>((set, get) => ({
    invoices: [],
    fetchInvoices: async (userId) => {
        try {
            const res = await fetch(`${API_URL}/invoices/${userId}`);
            if (res.ok) {
                const data = await res.json();
                set({ invoices: data });
            }
        } catch (error) {
            console.error('Failed to fetch invoices:', error);
        }
    },
    addInvoice: async (invoice) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            await fetch(`${API_URL}/invoices`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...invoice, userId: user.id }),
            });
            set((state) => ({ invoices: [...state.invoices, invoice] }));
        } catch (error) {
            console.error('Failed to add invoice:', error);
        }
    },
    updateInvoice: async (id, updatedInvoice) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            const currentInvoice = get().invoices.find(i => i.id === id);
            if (!currentInvoice) return;
            const newInvoice = { ...currentInvoice, ...updatedInvoice };
            await fetch(`${API_URL}/invoices`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newInvoice, userId: user.id }),
            });
            set((state) => ({
                invoices: state.invoices.map((inv) => inv.id === id ? newInvoice : inv),
            }));
        } catch (error) {
            console.error('Failed to update invoice:', error);
        }
    },
    deleteInvoice: async (id) => {
        try {
            await fetch(`${API_URL}/invoices/${id}`, { method: 'DELETE' });
            set((state) => ({ invoices: state.invoices.filter((inv) => inv.id !== id) }));
        } catch (error) {
            console.error('Failed to delete invoice:', error);
        }
    },
    getInvoice: (id) => get().invoices.find((inv) => inv.id === id),
}));
