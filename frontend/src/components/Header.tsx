'use client';

import React from 'react';
import { Bell, User, LogOut, ChevronDown, Search, Command } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

export default function Header() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    const getPageTitle = (path: string) => {
        const routes: Record<string, string> = {
            '/dashboard': 'Financial Core',
            '/transactions': 'Ledger Operations',
            '/accounts': 'Asset Management',
            '/budgets': 'Fiscal Governance',
            '/goals': 'Wealth Objectives',
            '/analytics': 'Intelligence Engine'
        };
        return routes[path] || 'Interface';
    };

    return (
        <header className="sticky top-0 z-40 flex items-center justify-between w-full h-24 px-10 bg-white/80 dark:bg-black/80 backdrop-blur-2xl border-b border-gray-50 dark:border-gray-900/50 transition-all duration-300">
            <div className="flex items-center space-x-4">
                <div className="flex flex-col">
                    <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Intelligence Hub</span>
                        <div className="w-1 h-1 rounded-full bg-indigo-600" />
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] leading-none">{getPageTitle(pathname)}</span>
                    </div>
                    <h2 className="text-lg font-black text-gray-900 dark:text-white mt-1 tracking-tight">
                        {user?.first_name ? `Welcome back, ${user.first_name}` : 'Interface Initialization'}
                    </h2>
                </div>
            </div>

            <div className="flex items-center space-x-8">
                <div className="hidden lg:flex items-center px-4 py-2 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 group focus-within:border-indigo-600/50 transition-all">
                    <Search className="w-4 h-4 text-gray-400 mr-3" />
                    <input
                        type="text"
                        placeholder="Search assets or operations..."
                        className="bg-transparent border-none outline-none text-xs font-bold text-gray-600 dark:text-gray-400 placeholder:text-gray-400 w-48"
                    />
                    <div className="flex items-center ml-4 px-1.5 py-0.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-md shadow-sm">
                        <Command className="w-2.5 h-2.5 text-gray-400 mr-1" />
                        <span className="text-[10px] font-black text-gray-400">K</span>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <button className="relative p-3 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-gray-50 dark:bg-gray-900 rounded-2xl transition-all hover:scale-105 active:scale-95 group">
                        <Bell className="w-5 h-5 group-hover:fill-current" />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 border-2 border-white dark:border-gray-900 rounded-full animate-bounce" />
                    </button>

                    <div className="h-8 w-px bg-gray-100 dark:bg-gray-800 mx-2" />

                    <div className="relative">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="flex items-center space-x-4 p-1 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-all group"
                        >
                            <div className="relative">
                                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white text-sm font-black ring-4 ring-white dark:ring-black shadow-lg shadow-indigo-200 dark:shadow-none transition-transform group-hover:scale-105">
                                    {user?.first_name?.charAt(0) || <User className="w-5 h-5" />}
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-black rounded-full shadow-sm" />
                            </div>
                            <div className="hidden md:block text-left">
                                <p className="text-sm font-black text-gray-900 dark:text-white leading-none tracking-tight">{user?.first_name} {user?.last_name}</p>
                                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mt-1.5">Executive Level</p>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isMenuOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isMenuOpen && (
                            <div className="absolute right-0 mt-4 w-64 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-50 dark:border-gray-800 py-3 animate-in shadow-gray-200/50 dark:shadow-none overflow-hidden z-[60]">
                                <div className="px-6 py-4 border-b border-gray-50 dark:border-gray-800">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Authentication Context</p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white mt-2 truncate">{user?.email}</p>
                                </div>
                                <div className="p-2">
                                    <button className="flex items-center w-full px-4 py-3 text-xs font-black text-gray-500 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all uppercase tracking-widest group">
                                        <User className="w-4 h-4 mr-3 transition-transform group-hover:scale-110" />
                                        Profile Overview
                                    </button>
                                    <div className="h-px bg-gray-50 dark:bg-gray-800 my-1 mx-4" />
                                    <button
                                        onClick={logout}
                                        className="flex items-center w-full px-4 py-3 text-xs font-black text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition-all uppercase tracking-widest group"
                                    >
                                        <LogOut className="w-4 h-4 mr-3 transition-transform group-hover:scale-110" />
                                        Terminate Access
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
