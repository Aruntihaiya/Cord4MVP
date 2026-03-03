'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { LogOut, LayoutDashboard, Truck, Wallet } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || !user) return null;

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <Link href="/payouts" className="text-xl font-bold text-indigo-600 tracking-tight">
                                PayoutGate
                            </Link>
                        </div>
                        <div className="flex sm:-my-px sm:ml-6 sm:space-x-8 ml-4">
                            <Link
                                href="/payouts"
                                className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-black hover:text-gray-700 hover:border-gray-300 transition-colors"
                            >
                                <Wallet className="w-4 h-4 mr-1 sm:mr-2" />
                                <span className="hidden sm:inline">Payouts</span>
                                <span className="sm:hidden">Payouts</span>
                            </Link>
                            <Link
                                href="/vendors"
                                className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-black hover:text-gray-700 hover:border-gray-300 transition-colors"
                            >
                                <Truck className="w-4 h-4 mr-1 sm:mr-2" />
                                <span className="hidden sm:inline">Vendors</span>
                                <span className="sm:hidden">Vendors</span>
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div className="hidden sm:flex flex-col items-end mr-4">
                            <span className="text-xs font-semibold text-black uppercase">{user.role}</span>
                            <span className="text-sm font-medium text-black">{user.email}</span>
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 rounded-full text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-all focus:outline-none"
                            title="Logout"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
