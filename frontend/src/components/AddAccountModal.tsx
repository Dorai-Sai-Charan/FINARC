'use client';

import React, { useState } from 'react';
import * as T from '@/types';
import { X, Plus, Landmark, DollarSign } from 'lucide-react';
import { accountsApi } from '@/lib/api';

interface AddAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    account?: T.Account | null;
}

export default function AddAccountModal({ isOpen, onClose, onSuccess, account }: AddAccountModalProps) {
    const [name, setName] = useState('');
    const [balance, setBalance] = useState('0');
    const [accountType, setAccountType] = useState<T.Account['account_type']>('SAVINGS');
    const [isSubmitting, setIsSubmitting] = useState(false);

    React.useEffect(() => {
        if (account) {
            setName(account.name || '');
            setBalance(account.balance?.toString() || '0');
            setAccountType(account.account_type || 'SAVINGS');
        } else {
            setName('');
            setBalance('0');
            setAccountType('SAVINGS');
        }
    }, [account, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (account) {
                await accountsApi.update(account.id, {
                    name,
                    balance: parseFloat(balance),
                    account_type: accountType
                });
            } else {
                await accountsApi.create({
                    name,
                    balance: parseFloat(balance),
                    account_type: accountType
                });
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to save account', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between p-8 border-b border-gray-50 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">{account ? 'Edit Account' : 'New Account'}</h2>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Initialize financial source</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-2xl transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Account Label</label>
                        <div className="relative group">
                            <Landmark className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600" />
                            <input
                                type="text"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-bold text-sm transition-all"
                                placeholder="e.g., Global Savings, My Wallet"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Account Type</label>
                            <div className="flex p-1 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => setAccountType('SAVINGS')}
                                    className={`flex-1 py-2.5 rounded-xl text-[11px] font-black transition-all ${accountType === 'SAVINGS' ? 'bg-white dark:bg-gray-900 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    SAVINGS
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAccountType('WALLET')}
                                    className={`flex-1 py-2.5 rounded-xl text-[11px] font-black transition-all ${accountType === 'WALLET' ? 'bg-white dark:bg-gray-900 text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    WALLET
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAccountType('CREDIT')}
                                    className={`flex-1 py-2.5 rounded-xl text-[11px] font-black transition-all ${accountType === 'CREDIT' ? 'bg-white dark:bg-gray-900 text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    CREDIT
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Starting Balance</label>
                            <div className="relative group">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600" />
                                <input
                                    type="number"
                                    step="0.01"
                                    className="w-full pl-10 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-indigo-600 font-black text-lg transition-all"
                                    value={balance}
                                    onChange={(e) => setBalance(e.target.value)}
                                    required
                                />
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
                                    {account ? <Landmark className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                                    {account ? 'Save Changes' : 'Create Account'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
