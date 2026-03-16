'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddAccountModal from '@/components/AddAccountModal';
import { accountsApi } from '@/lib/api';
import { Plus, CreditCard, Wallet, Landmark, Trash2, ArrowRight, MoreVertical } from 'lucide-react';

const typeConfig: any = {
    'SAVINGS': {
        icon: Landmark,
        color: 'indigo',
        gradient: 'from-indigo-600 to-indigo-800',
        label: 'Savings Account'
    },
    'WALLET': {
        icon: Wallet,
        color: 'emerald',
        gradient: 'from-emerald-600 to-emerald-800',
        label: 'Cash & Wallet'
    },
    'CREDIT': {
        icon: CreditCard,
        color: 'rose',
        gradient: 'from-rose-600 to-rose-800',
        label: 'Credit Line'
    }
};

export default function AccountsPage() {
    const [accounts, setAccounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await accountsApi.list();
            setAccounts(res.data);
        } catch (error) {
            console.error('Failed to fetch accounts', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this account?')) return;
        try {
            await accountsApi.delete(id);
            fetchAccounts();
        } catch (error) {
            console.error('Failed to delete account', error);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">
                        Financial Assets
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">
                        Monitor and manage your liquidity across platforms
                    </p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Account
                </button>
            </div>

            <AddAccountModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchAccounts}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-100 dark:bg-gray-800 rounded-[2.5rem] animate-pulse" />)
                ) : accounts.length > 0 ? (
                    accounts.map((acc) => {
                        const config = typeConfig[acc.account_type] || typeConfig['SAVINGS'];
                        const Icon = config.icon;
                        return (
                            <div key={acc.id} className="group relative flex flex-col p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 overflow-hidden">
                                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${config.gradient} opacity-[0.03] dark:opacity-[0.1] rounded-bl-[5rem] -mr-8 -mt-8 transition-transform group-hover:scale-125`} />

                                <div className="flex items-start justify-between mb-8 relative z-10">
                                    <div className={`p-4 rounded-2xl bg-${config.color}-50 dark:bg-${config.color}-900/20 text-${config.color}-600 dark:text-${config.color}-400 transition-transform group-hover:rotate-6`}>
                                        <Icon className="w-7 h-7" />
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all">
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(acc.id)}
                                            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="relative z-10">
                                    <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">{acc.name}</h3>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.15em] mt-1">{config.label}</p>
                                </div>

                                <div className="mt-8 relative z-10">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Available Balance</p>
                                    <div className="flex items-baseline space-x-1">
                                        <span className="text-2xl font-black text-gray-900 dark:text-white">$</span>
                                        <span className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
                                            {Number(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between relative z-10">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                                        Active Status
                                    </span>
                                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-24 text-center">
                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Landmark className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">No assets registered</h3>
                        <p className="text-sm font-bold text-gray-400 mt-2 max-w-sm mx-auto">
                            Add your first account to start tracking your total net worth and liquidity
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
