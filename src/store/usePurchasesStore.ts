import { create } from 'zustand';
import { Invoice } from '../types';

const API_URL = 'http://localhost:5000/api';

export interface Purchase extends Invoice {
    supplierId: string;
}

interface PurchasesState {
    purchases: Purchase[];
    fetchPurchases: (userId: number) => Promise<void>;
    addPurchase: (purchase: Purchase) => Promise<void>;
    updatePurchase: (id: string, purchase: Partial<Purchase>) => Promise<void>;
    deletePurchase: (id: string) => Promise<void>;
    getPurchase: (id: string) => Purchase | undefined;
}

export const usePurchasesStore = create<PurchasesState>((set, get) => ({
    purchases: [],
    fetchPurchases: async (userId) => {
        try {
            const res = await fetch(`${API_URL}/purchases/${userId}`);
            if (res.ok) {
                const data = await res.json();
                set({ purchases: data });
            }
        } catch (error) {
            console.error('Failed to fetch purchases:', error);
        }
    },
    addPurchase: async (purchase) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            await fetch(`${API_URL}/purchases`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...purchase, userId: user.id }),
            });
            set((state) => ({ purchases: [...state.purchases, purchase] }));
        } catch (error) {
            console.error('Failed to add purchase:', error);
        }
    },
    updatePurchase: async (id, updatedPurchase) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            const currentPurchase = get().purchases.find(p => p.id === id);
            if (!currentPurchase) return;
            const newPurchase = { ...currentPurchase, ...updatedPurchase };
            await fetch(`${API_URL}/purchases`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newPurchase, userId: user.id }),
            });
            set((state) => ({
                purchases: state.purchases.map((p) => p.id === id ? newPurchase : p),
            }));
        } catch (error) {
            console.error('Failed to update purchase:', error);
        }
    },
    deletePurchase: async (id) => {
        try {
            await fetch(`${API_URL}/purchases/${id}`, { method: 'DELETE' });
            set((state) => ({ purchases: state.purchases.filter((p) => p.id !== id) }));
        } catch (error) {
            console.error('Failed to delete purchase:', error);
        }
    },
    getPurchase: (id) => get().purchases.find((p) => p.id === id),
}));
