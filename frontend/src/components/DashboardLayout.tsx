'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-gray-950">
                <div className="flex flex-col items-center">
                    <div className="relative w-20 h-20 mb-8">
                        <div className="absolute inset-0 border-4 border-indigo-600/20 rounded-3xl" />
                        <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-3xl animate-spin" />
                    </div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] animate-pulse">Initializing Interface</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-gray-100">
            <Sidebar />
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto p-4 md:p-10 no-scrollbar">
                    <div className="max-w-[1600px] mx-auto animate-slide-up">
                        {children}
                    </div>
                    <div className="h-20" /> {/* Extra spacing at bottom */}
                </main>
            </div>
        </div>
    );
}
