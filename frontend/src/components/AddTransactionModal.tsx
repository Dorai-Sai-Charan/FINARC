'use client';

import React, { useState } from 'react';
import * as T from '@/types';
import { X, Plus, CreditCard, Tag, FileText, ArrowUpCircle, ArrowDownCircle, Target } from 'lucide-react';
import { transactionsApi } from '@/lib/api';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    accounts: T.Account[];
    categories: T.Category[];
    goals: T.Goal[];
    onSuccess: () => void;
}

export default function AddTransactionModal({ isOpen, onClose, accounts, categories, goals, onSuccess }: AddTransactionModalProps) {
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<T.Transaction['type']>('WITHDRAW');
    const [description, setDescription] = useState('');
    const [accountId, setAccountId] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [goalId, setGoalId] = useState('');
    const [tags, setTags] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const transactionData: Partial<T.Transaction> & { receiver_account_id?: string; sender_account_id?: string } = {
                amount: parseFloat(amount),
                type,
                description,
                category_id: categoryId || undefined,
                goal_id: goalId || undefined,
                tags: tags || undefined,
            };

            if (type === 'DEPOSIT') {
                transactionData.receiver_account_id = accountId;
            } else {
                transactionData.sender_account_id = accountId;
            }

            await transactionsApi.create(transactionData);
            onSuccess();
            onClose();
            // Reset state
            setAmount('');
            setDescription('');
            setTags('');
        } catch (error) {
            console.error('Failed to add transaction', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between p-8 border-b border-gray-50 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">New Transaction</h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Record financial activity</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-2xl transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
                    <div className="flex p-1.5 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                        <button
                            type="button"
                            onClick={() => setType('WITHDRAW')}
                            className={`flex-1 flex items-center justify-center py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === 'WITHDRAW'
                                ? 'bg-white dark:bg-gray-900 text-rose-600 shadow-sm'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <ArrowUpCircle className="w-4 h-4 mr-2" />
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('DEPOSIT')}
                            className={`flex-1 flex items-center justify-center py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === 'DEPOSIT'
                                ? 'bg-white dark:bg-gray-900 text-emerald-600 shadow-sm'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <ArrowDownCircle className="w-4 h-4 mr-2" />
                            Income
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Account Source</label>
                            <div className="relative group">
                                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                                <select
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm appearance-none transition-all"
                                    value={accountId}
                                    onChange={(e) => setAccountId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Account</option>
                                    {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Value (USD)</label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400 group-focus-within:text-indigo-600">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    className="w-full pl-8 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-black text-lg transition-all"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Classification</label>
                            <div className="relative group">
                                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                                <select
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm appearance-none transition-all"
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Financial Goal</label>
                            <div className="relative group">
                                <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                                <select
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm appearance-none transition-all"
                                    value={goalId}
                                    onChange={(e) => setGoalId(e.target.value)}
                                >
                                    <option value="">No Allocation</option>
                                    {goals.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Metadata Tags</label>
                        <div className="relative group">
                            <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                            <input
                                type="text"
                                placeholder="e.g. essential, luxury, recurring"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm transition-all"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Memo / Description</label>
                        <div className="relative group">
                            <FileText className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                            <textarea
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-medium text-sm transition-all h-24 resize-none"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe this transaction..."
                            />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex items-center justify-center py-4 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                        >
                            {isSubmitting ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Plus className="w-5 h-5 mr-2" />
                                    Confirm Transaction
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
