import React, { createContext, useContext, useState, useEffect } from 'react';

import { useItemsStore, useInvoicesStore, useCustomersStore, useExpensesStore, usePurchasesStore } from '../store';

interface User {
    id: number;
    username: string;
    storeName: string;
    role?: 'user' | 'admin';
    subscriptionStatus?: string;
    address?: string;
    phone?: string;
    email?: string;
    gstin?: string;
    bankName?: string;
    accountNumber?: string;
    ifsc?: string;
}

interface AuthContextType {
    user: User | null;
    login: (userData: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    // Fetch all user data from database
    const fetchUserData = async (userId: number) => {
        try {
            // Fetch all data in parallel
            await Promise.all([
                useItemsStore.getState().fetchItems(userId),
                useInvoicesStore.getState().fetchInvoices(userId),
                useCustomersStore.getState().fetchCustomers(userId),
                useExpensesStore.getState().fetchExpenses(userId),
                usePurchasesStore.getState().fetchPurchases(userId),
            ]);
            console.log('✅ All user data loaded from database');
        } catch (error) {
            console.error('Failed to fetch user data:', error);
            // toast.error('Failed to load some user data. Please refresh.'); 
            // Commented out to avoid spamming on load if backend is down, but good for debugging
        }
    };

    // Fetch data when user is already logged in (on app load)
    useEffect(() => {
        if (user?.id) {
            fetchUserData(user.id);
        }
    }, []); // Only run once on mount

    const login = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));

        // Fetch all user data from database after login
        if (userData.id) {
            fetchUserData(userData.id);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');

        // Clear all stores
        useItemsStore.setState({ items: [] });
        useInvoicesStore.setState({ invoices: [] });
        useCustomersStore.setState({ customers: [] });
        useExpensesStore.setState({ expenses: [] });
        usePurchasesStore.setState({ purchases: [] });
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
