'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as T from '@/types';
import { Bell, User, LogOut, ChevronDown, Search, Command } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import { searchApi, notificationsApi, profileApi } from '@/lib/api';

export default function Header() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<{
        transactions: T.Transaction[];
        accounts: T.Account[];
        categories: T.Category[];
    } | null>(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // Notifications State
    const [notifications, setNotifications] = useState<T.Notification[]>([]);
    const [isNotifOpen, setIsNotifOpen] = useState(false);

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [profileData, setProfileData] = useState<{
        user: T.User;
        total_balance: number;
        total_transactions: number;
        monthly_income: number;
        monthly_expense: number;
    } | null>(null);

    const searchRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await notificationsApi.list();
            setNotifications(res.data.filter((n: T.Notification) => !n.is_read));
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    }, []);

    const fetchProfile = useCallback(async () => {
        try {
            const res = await profileApi.overview();
            setProfileData(res.data);
            setIsProfileOpen(true);
        } catch (error) {
            console.error('Failed to fetch profile', error);
        }
    }, []);

    const handleSearch = async (val: string) => {
        setSearchTerm(val);
        if (val.length > 2) {
            try {
                const res = await searchApi.query(val);
                setSearchResults(res.data);
                setIsSearchOpen(true);
            } catch (error) {
                console.error('Search failed', error);
            }
        } else {
            setIsSearchOpen(false);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await notificationsApi.markAsRead(id);
            setNotifications((prev: T.Notification[]) => prev.filter(n => n.id !== id));
        } catch (error) {
            console.error('Failed to mark as read', error);
        }
    };

    useEffect(() => {
        const init = async () => {
            await fetchNotifications();
        };
        init();
        const interval = setInterval(fetchNotifications, 60000);

        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
                setIsNotifOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            clearInterval(interval);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [fetchNotifications]);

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
                <div ref={searchRef} className="relative hidden lg:block">
                    <div className="flex items-center px-4 py-2 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 group focus-within:border-indigo-600/50 transition-all">
                        <Search className="w-4 h-4 text-gray-400 mr-3" />
                        <input
                            type="text"
                            placeholder="Search assets or operations..."
                            className="bg-transparent border-none outline-none text-xs font-bold text-gray-600 dark:text-gray-400 placeholder:text-gray-400 w-48"
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                        <div className="flex items-center ml-4 px-1.5 py-0.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-md shadow-sm">
                            <Command className="w-2.5 h-2.5 text-gray-400 mr-1" />
                            <span className="text-[10px] font-black text-gray-400">K</span>
                        </div>
                    </div>

                    {isSearchOpen && searchResults && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-[2rem] shadow-2xl z-50 p-6 max-h-[400px] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-2 duration-300">
                            {searchResults.transactions.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-2">Transactions</h4>
                                    {searchResults.transactions.map((t: T.Transaction) => (
                                        <div key={t.id} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-all cursor-pointer">
                                            <p className="text-xs font-black text-gray-900 dark:text-white">{t.description}</p>
                                            <p className="text-[10px] font-bold text-indigo-600">${Number(t.amount).toLocaleString()}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {searchResults.accounts.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-2">Accounts</h4>
                                    {searchResults.accounts.map((a: T.Account) => (
                                        <div key={a.id} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-all cursor-pointer">
                                            <p className="text-xs font-black text-gray-900 dark:text-white">{a.name}</p>
                                            <p className="text-[10px] font-bold text-emerald-600">${Number(a.balance).toLocaleString()}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {searchResults.categories.length > 0 && (
                                <div>
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-2">Sectors</h4>
                                    {searchResults.categories.map((c: T.Category) => (
                                        <div key={c.id} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-all cursor-pointer">
                                            <p className="text-xs font-black text-gray-900 dark:text-white">{c.name}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {searchResults.transactions.length === 0 && searchResults.accounts.length === 0 && searchResults.categories.length === 0 && (
                                <p className="text-[10px] font-bold text-center text-gray-400 py-4">No results for &quot;{searchTerm}&quot;</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center space-x-3">
                    <div ref={notifRef} className="relative">
                        <button
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                            className="relative p-3 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-gray-50 dark:bg-gray-900 rounded-2xl transition-all hover:scale-105 active:scale-95 group"
                        >
                            <Bell className="w-5 h-5 group-hover:fill-current" />
                            {notifications.length > 0 && (
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 border-2 border-white dark:border-gray-900 rounded-full animate-bounce" />
                            )}
                        </button>

                        {isNotifOpen && (
                            <div className="absolute top-full right-0 mt-4 w-96 bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-[2rem] shadow-2xl z-50 p-6 animate-in fade-in slide-in-from-top-4 duration-300">
                                <div className="flex items-center justify-between mb-6">
                                    <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Intelligence Feed</h4>
                                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[10px] font-black">{notifications.length} NEW</span>
                                </div>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
                                    {notifications.length > 0 ? (
                                        notifications.map((n: T.Notification) => (
                                            <div key={n.id} className="group flex items-start p-3 bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-all border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/30">
                                                <div className="flex-1">
                                                    <p className="text-xs font-black text-gray-900 dark:text-white uppercase leading-none">{n.title}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 mt-1.5 leading-snug">{n.description}</p>
                                                    <button
                                                        onClick={() => markAsRead(n.id)}
                                                        className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mt-2 hover:underline"
                                                    >
                                                        Trace Read
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 opacity-30">
                                            <Bell className="w-8 h-8 mx-auto mb-2" />
                                            <p className="text-[10px] font-black uppercase tracking-widest">Feed clear</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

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
                                    <button
                                        onClick={fetchProfile}
                                        className="flex items-center w-full px-4 py-3 text-xs font-black text-gray-500 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-all uppercase tracking-widest group"
                                    >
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
            {isProfileOpen && profileData && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setIsProfileOpen(false)} />
                    <div className="relative w-full max-w-lg bg-white dark:bg-gray-950 rounded-[3.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-500 border border-gray-100 dark:border-gray-800">
                        <div className="text-center mb-10">
                            <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-purple-600 mx-auto mb-6 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-indigo-200 dark:shadow-none">
                                {profileData.user?.first_name?.charAt(0) || '?'}
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{profileData.user?.first_name} {profileData.user?.last_name}</h3>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mt-2">Executive Authentication Key: 0x{profileData.user?.id?.substring(0, 8) || 'N/A'}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Assets</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">${profileData.total_balance.toLocaleString()}</p>
                            </div>
                            <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Matrix Hits</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">{profileData.total_transactions}</p>
                            </div>
                            <div className="p-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-[2rem] border border-emerald-100 dark:border-emerald-900/30">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Fiscal Influx</p>
                                <p className="text-2xl font-black text-emerald-600 tracking-tighter">${profileData.monthly_income.toLocaleString()}</p>
                            </div>
                            <div className="p-6 bg-rose-50 dark:bg-rose-900/10 rounded-[2rem] border border-rose-100 dark:border-rose-900/30">
                                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-2">Fiscal Outflux</p>
                                <p className="text-2xl font-black text-rose-600 tracking-tighter">${profileData.monthly_expense.toLocaleString()}</p>
                            </div>
                        </div>

                        <button
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full mt-10 py-5 bg-gray-900 dark:bg-white dark:text-black text-white font-black uppercase text-xs tracking-widest rounded-3xl hover:bg-black dark:hover:bg-gray-100 transition-all active:scale-95"
                        >
                            Deactivate View
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}
