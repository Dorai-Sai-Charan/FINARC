'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddBudgetModal from '@/components/AddBudgetModal';
import BudgetDetailModal from '@/components/BudgetDetailModal';
import { financeApi } from '@/lib/api';
import * as T from '@/types';
import { Plus, PieChart, TrendingUp, ArrowRight, Trash2 } from 'lucide-react';

export default function BudgetsPage() {
    const [budgets, setBudgets] = useState<T.Budget[]>([]);
    const [categories, setCategories] = useState<T.Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBudget, setSelectedBudget] = useState<T.Budget | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [budRes, catRes] = await Promise.all([
                financeApi.budgets(),
                financeApi.categories()
            ]);
            setBudgets(budRes.data);
            setCategories(catRes.data);
        } catch (error) {
            console.error('Failed to fetch budgets', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to terminate this budget frame?')) {
            try {
                await financeApi.deleteBudget(id);
                fetchData();
            } catch (error) {
                console.error('Failed to delete budget', error);
            }
        }
    };

    const handleViewDetails = (budget: T.Budget) => {
        setSelectedBudget(budget);
        setIsDetailModalOpen(true);
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white uppercase">
                        Fiscal Governance
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-bold mt-1 tracking-tight">
                        Orchestrating capital allocation and spending thresholds
                    </p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-6 py-3 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Configure Budget
                </button>
            </div>

            <AddBudgetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                categories={categories}
                onSuccess={fetchData}
            />

            {selectedBudget && (
                <BudgetDetailModal
                    isOpen={isDetailModalOpen}
                    onClose={() => setIsDetailModalOpen(false)}
                    budget={selectedBudget}
                />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-10">
                {loading ? (
                    [1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-gray-50 dark:bg-gray-800 rounded-[3rem] animate-pulse" />)
                ) : budgets.length > 0 ? (
                    budgets.map((b) => {
                        const spent = Number(b.current_spent) || 0;
                        const percentage = Math.min((spent / Number(b.amount)) * 100, 100);
                        const isOver = spent > b.amount;
                        const isWarning = percentage > 85 && percentage <= 100;

                        return (
                            <div key={b.id} className="group relative p-10 bg-white dark:bg-gray-900 rounded-[3rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]">
                                <div className="flex justify-between items-start mb-10">
                                    <div className="flex items-center space-x-5">
                                        <div className={`p-5 rounded-[2rem] transition-transform group-hover:rotate-12 ${isOver ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400' :
                                            isWarning ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400' :
                                                'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400'
                                            }`}>
                                            <PieChart className="w-7 h-7" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">{b.category_name || 'System allocation'}</h3>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-2">Recurrence: {b.period}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(b.id)}
                                        className="p-3 text-gray-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-2xl transition-all"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex justify-between items-end">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Status protocol</p>
                                            <span className={`text-xs font-black uppercase tracking-[0.2em] ${isOver ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-emerald-600'
                                                }`}>
                                                {isOver ? 'Limit Terminated' : isWarning ? 'Critical Threshold' : 'Nominal Operations'}
                                            </span>
                                        </div>
                                        <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{percentage.toFixed(0)}%</span>
                                    </div>

                                    <div className="w-full h-4 bg-gray-50 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ease-out ${isOver ? 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.5)]' :
                                                isWarning ? 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]' :
                                                    'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]'
                                                }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>

                                    <div className="flex justify-between items-center text-right pt-2">
                                        <div className="text-left">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Consumption</p>
                                            <p className="text-lg font-black text-gray-900 dark:text-white tracking-tight">${Number(spent).toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Initial Frame</p>
                                            <p className="text-lg font-black text-gray-900 dark:text-white tracking-tight">${Number(b.amount).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-10 pt-8 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className={`p-2 rounded-xl ${isOver ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                            <TrendingUp className="w-4 h-4" />
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            {isOver ? `$${(spent - Number(b.amount)).toLocaleString()} deviation` : `$${(Number(b.amount) - spent).toLocaleString()} capacity`}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleViewDetails(b)}
                                        className="flex items-center px-4 py-2 bg-gray-50 dark:bg-gray-900 text-[10px] font-black text-indigo-600 hover:text-white hover:bg-indigo-600 dark:hover:bg-indigo-600 rounded-xl uppercase tracking-[0.3em] transition-all group"
                                    >
                                        View Details
                                        <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-40 text-center">
                        <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-[3rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                            <Plus className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Empty fiscal landscape</h3>
                        <p className="text-sm font-bold text-gray-400 mt-2 max-w-sm mx-auto tracking-tight">
                            Strategize your spending by initializing budget frames for specific categories
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
