'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    email: string;
    role: 'OPS' | 'FINANCE';
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, role: 'OPS' | 'FINANCE', id: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = (email: string, role: 'OPS' | 'FINANCE', id: string) => {
        const newUser = { id, email, role };
        setUser(newUser);
        localStorage.setItem('user', JSON.stringify(newUser));
        // Hard redirect is handled in the login page
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        // Clear cookie manually too
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
