'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Receipt,
    Wallet,
    PieChart,
    Target,
    LogOut,
    TrendingUp,
    ChevronLeft,
    ChevronRight,
    Zap,
    Briefcase
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { name: 'Transactions', icon: Receipt, href: '/transactions' },
    { name: 'Accounts', icon: Wallet, href: '/accounts' },
    { name: 'Budgets', icon: PieChart, href: '/budgets' },
    { name: 'Goals', icon: Target, href: '/goals' },
    { name: 'Investments', icon: Briefcase, href: '/investments' },
    { name: 'Analytics', icon: TrendingUp, href: '/analytics' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <aside
            className={`relative flex flex-col h-screen bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 transition-all duration-500 ease-in-out z-50 ${isCollapsed ? 'w-24' : 'w-72'
                }`}
        >
            <div className={`flex items-center h-24 border-b border-gray-50 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'px-8'}`}>
                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none animate-pulse-slow">
                        <Zap className="w-6 h-6 text-white fill-current" />
                    </div>
                    {!isCollapsed && (
                        <h1 className="text-2xl font-black tracking-tighter text-gray-900 dark:text-white">
                            FIN<span className="text-indigo-600">ARC</span>
                        </h1>
                    )}
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto py-8 space-y-2 px-4 no-scrollbar">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center h-14 rounded-2xl transition-all duration-300 group relative ${isActive
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-none translate-x-1'
                                : 'text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-indigo-600'
                                } ${isCollapsed ? 'justify-center p-0' : 'px-4'}`}
                        >
                            <Icon className={`w-5 h-5 min-w-[20px] transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'group-hover:text-indigo-600'}`} />
                            {!isCollapsed && (
                                <span className={`ml-4 font-bold tracking-tight text-sm ${isActive ? 'text-white' : 'text-inherit'}`}>
                                    {item.name}
                                </span>
                            )}
                            {isActive && !isCollapsed && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/40 animate-pulse" />
                            )}

                            {/* Tooltip for collapsed state */}
                            {isCollapsed && (
                                <div className="absolute left-full ml-4 px-3 py-1 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-2 group-hover:translate-x-0 z-50 whitespace-nowrap">
                                    {item.name}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 mt-auto">
                <div className={`p-4 rounded-3xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">System Status</p>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-gray-600 dark:text-gray-400">Nodes Synchronized</span>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className={`group flex items-center h-14 w-full mt-4 transition-all duration-300 rounded-2xl ${isCollapsed ? 'justify-center p-0' : 'px-4'
                        } text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/10`}
                >
                    <LogOut className="w-5 h-5 min-w-[20px] transition-transform group-hover:scale-110" />
                    {!isCollapsed && <span className="ml-4 font-bold tracking-tight text-sm">Terminate Session</span>}
                </button>
            </div>

            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-4 top-12 w-8 h-8 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all text-gray-400 hover:text-indigo-600 group z-[60]"
            >
                {isCollapsed ? <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" /> : <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />}
            </button>
        </aside>
    );
}
