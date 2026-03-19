'use client';

import React, { useState } from 'react';
import * as T from '@/types';
import { X, Plus, PieChart, DollarSign, Calendar } from 'lucide-react';
import { financeApi } from '@/lib/api';

interface AddBudgetModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: T.Category[];
    onSuccess: () => void;
}

export default function AddBudgetModal({ isOpen, onClose, categories, onSuccess }: AddBudgetModalProps) {
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [period, setPeriod] = useState('MONTHLY');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await financeApi.createBudget({
                amount: parseFloat(amount),
                category_id: categoryId,
                period
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to add budget', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between p-8 border-b border-gray-50 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">Configure Budget</h2>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Define spending boundaries</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-2xl transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Spending Category</label>
                        <div className="relative group">
                            <PieChart className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                            <select
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm appearance-none transition-all"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                required
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Allocation Limit</label>
                            <div className="relative group">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600" />
                                <input
                                    type="number"
                                    step="0.01"
                                    className="w-full pl-10 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-black text-lg transition-all"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Time Horizon</label>
                            <div className="relative group">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                                <select
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm appearance-none transition-all"
                                    value={period}
                                    onChange={(e) => setPeriod(e.target.value)}
                                >
                                    <option value="MONTHLY">Monthly Cycle</option>
                                    <option value="YEARLY">Annual Cycle</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex items-center justify-center py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                        >
                            {isSubmitting ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Plus className="w-5 h-5 mr-2" />
                                    Establish Budget
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
