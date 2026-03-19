'use client';

import React, { useEffect, useState } from 'react';
import { X, ArrowUpRight, Search, PieChart } from 'lucide-react';
import { transactionsApi } from '@/lib/api';

import * as T from '@/types';

interface BudgetDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    budget: T.Budget;
}

export default function BudgetDetailModal({ isOpen, onClose, budget }: BudgetDetailModalProps) {
    const [transactions, setTransactions] = useState<T.Transaction[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && budget) {
            const fetchTransactions = async () => {
                setLoading(true);
                try {
                    const res = await transactionsApi.list({
                        category_id: budget.category_id,
                        // Could also filter by month/year matching budget
                    });
                    setTransactions(res.data);
                } catch (error) {
                    console.error('Failed to fetch budget transactions', error);
                } finally {
                    setLoading(false);
                }
            };
            fetchTransactions();
        }
    }, [isOpen, budget]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />

            <div className="relative w-full max-w-2xl bg-white dark:bg-gray-950 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-gray-800">
                <div className="px-10 py-10 flex items-center justify-between border-b border-gray-50 dark:border-gray-900 bg-gray-50/30">
                    <div className="flex items-center">
                        <div className="p-4 bg-indigo-600 text-white rounded-3xl mr-5 shadow-lg shadow-indigo-100 dark:shadow-none">
                            <PieChart className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                                {budget?.category_name || 'Budget'} Intel
                            </h2>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Fiscal Drilling: Category Allocation</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white dark:hover:bg-gray-900 rounded-2xl transition-all shadow-sm">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-10">
                    <div className="grid grid-cols-2 gap-6 mb-10">
                        <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Allocated Budget</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">${Number(budget?.amount).toLocaleString()}</p>
                        </div>
                        <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Current Consumption</p>
                            <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">${Number(budget?.current_spent).toLocaleString()}</p>
                        </div>
                    </div>

                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Recent Operations</h4>

                    <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar pr-2">
                        {loading ? (
                            [1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl animate-pulse" />)
                        ) : transactions.length > 0 ? (
                            transactions.map((t) => (
                                <div key={t.id} className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 border border-gray-50 dark:border-gray-800 rounded-[1.5rem] group hover:border-indigo-100 dark:hover:border-indigo-900/50 transition-all shadow-sm">
                                    <div className="flex items-center">
                                        <div className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-2xl mr-4 group-hover:scale-110 transition-transform">
                                            <ArrowUpRight className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tight">{t.description || 'System Ledger'}</p>
                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">
                                                {new Date(t.created_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-sm font-black text-gray-900 dark:text-white tracking-tighter">
                                        -${Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 opacity-30">
                                <Search className="w-10 h-10 mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-widest">No Sector Activity</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
