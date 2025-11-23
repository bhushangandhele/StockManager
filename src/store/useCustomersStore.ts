import { create } from 'zustand';
import { Customer } from '../types';

const API_URL = 'http://localhost:5000/api';

interface CustomersState {
    customers: Customer[];
    fetchCustomers: (userId: number) => Promise<void>;
    addCustomer: (customer: Customer) => Promise<void>;
    updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
    deleteCustomer: (id: string) => Promise<void>;
    getCustomer: (id: string) => Customer | undefined;
    resetCustomers: () => void;
}

export const useCustomersStore = create<CustomersState>((set, get) => ({
    customers: [],
    fetchCustomers: async (userId) => {
        try {
            const res = await fetch(`${API_URL}/customers/${userId}`);
            if (res.ok) {
                const data = await res.json();
                set({ customers: data });
            }
        } catch (error) {
            console.error('Failed to fetch customers:', error);
        }
    },
    addCustomer: async (customer) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            await fetch(`${API_URL}/customers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...customer, userId: user.id }),
            });
            set((state) => ({ customers: [...state.customers, customer] }));
        } catch (error) {
            console.error('Failed to add customer:', error);
        }
    },
    updateCustomer: async (id, updatedCustomer) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            const currentCustomer = get().customers.find(c => c.id === id);
            if (!currentCustomer) return;
            const newCustomer = { ...currentCustomer, ...updatedCustomer };
            await fetch(`${API_URL}/customers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newCustomer, userId: user.id }),
            });
            set((state) => ({
                customers: state.customers.map((c) => (c.id === id ? newCustomer : c)),
            }));
        } catch (error) {
            console.error('Failed to update customer:', error);
        }
    },
    deleteCustomer: async (id) => {
        try {
            await fetch(`${API_URL}/customers/${id}`, { method: 'DELETE' });
            set((state) => ({ customers: state.customers.filter((c) => c.id !== id) }));
        } catch (error) {
            console.error('Failed to delete customer:', error);
        }
    },
    getCustomer: (id) => get().customers.find((c) => c.id === id),
    resetCustomers: () => set({ customers: [] }),
}));
