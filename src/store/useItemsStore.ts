import { create } from 'zustand';
import { Item } from '../types';

const API_URL = 'http://localhost:5000/api';

interface ItemsState {
    items: Item[];
    fetchItems: (userId: number) => Promise<void>;
    addItem: (item: Item) => Promise<void>;
    updateItem: (id: string, item: Partial<Item>) => Promise<void>;
    deleteItem: (id: string) => Promise<void>;
    getItem: (id: string) => Item | undefined;
    resetItems: () => void;
}

export const useItemsStore = create<ItemsState>((set, get) => ({
    items: [],
    fetchItems: async (userId) => {
        try {
            const res = await fetch(`${API_URL}/items/${userId}`);
            if (res.ok) {
                const data = await res.json();
                set({ items: data });
            }
        } catch (error) {
            console.error('Failed to fetch items:', error);
        }
    },
    addItem: async (item) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            await fetch(`${API_URL}/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...item, userId: user.id }),
            });
            set((state) => ({ items: [...state.items, item] }));
        } catch (error) {
            console.error('Failed to add item:', error);
        }
    },
    updateItem: async (id, updatedItem) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.id) return;
            const currentItem = get().items.find(i => i.id === id);
            if (!currentItem) return;
            const newItem = { ...currentItem, ...updatedItem };
            await fetch(`${API_URL}/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newItem, userId: user.id }),
            });
            set((state) => ({
                items: state.items.map((item) => item.id === id ? newItem : item),
            }));
        } catch (error) {
            console.error('Failed to update item:', error);
        }
    },
    deleteItem: async (id) => {
        try {
            await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' });
            set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
        } catch (error) {
            console.error('Failed to delete item:', error);
        }
    },
    getItem: (id) => get().items.find((item) => item.id === id),
    resetItems: () => set({ items: [] }),
}));
