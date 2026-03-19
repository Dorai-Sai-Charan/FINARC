'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddGoalModal from '@/components/AddGoalModal';
import { financeApi } from '@/lib/api';
import * as T from '@/types';
import { Plus, Target, CheckCircle, Calendar, Sparkles, Trash2 } from 'lucide-react';

export default function GoalsPage() {
    const [goals, setGoals] = useState<T.Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchGoals = async () => {
        setLoading(true);
        try {
            const res = await financeApi.goals();
            setGoals(res.data);
        } catch (error) {
            console.error('Failed to fetch goals', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to terminate this financial objective?')) {
            try {
                await financeApi.deleteGoal(id);
                fetchGoals();
            } catch (error) {
                console.error('Failed to delete goal', error);
            }
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">
                        Wealth Accumulation
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">
                        Visualize your path towards long-term financial objectives
                    </p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Set New Objective
                </button>
            </div>

            <AddGoalModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchGoals}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => <div key={i} className="h-80 bg-gray-100 dark:bg-gray-800 rounded-[2.5rem] animate-pulse" />)
                ) : goals.length > 0 ? (
                    goals.map((g) => {
                        const current = g.current_amount || 0;
                        const target = g.target_amount;
                        const percentage = Math.min((current / target) * 100, 100);
                        const isReached = current >= target;

                        return (
                            <div key={g.id} className="group relative flex flex-col p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
                                {isReached && (
                                    <div className="absolute -top-3 -right-3 p-3 bg-emerald-500 text-white rounded-2xl shadow-lg z-20 animate-bounce">
                                        <CheckCircle className="w-6 h-6" />
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-8">
                                    <div className={`p-4 rounded-2xl transition-transform group-hover:scale-110 ${isReached ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400'
                                        }`}>
                                        <Target className="w-7 h-7" />
                                    </div>
                                    <div className="flex flex-col items-end space-y-2">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${isReached ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20'
                                            }`}>
                                            {isReached ? 'Completed' : 'Accelerating'}
                                        </span>
                                        <button
                                            onClick={() => handleDelete(g.id)}
                                            className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight tracking-tight">{g.name}</h3>
                                    <div className="flex items-center text-gray-400 mt-2">
                                        <Calendar className="w-4 h-4 mr-2" />
                                        <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                                            {g.deadline ? `Target: ${new Date(g.deadline).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}` : 'Infinite Horizon'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-auto space-y-4">
                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Current Stash</span>
                                            <span className="text-xl font-black text-gray-900 dark:text-white tracking-tight">${Number(current).toLocaleString()}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Objective</span>
                                            <p className="text-sm font-black text-indigo-600 mb-0.5">${Number(target).toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <div className="relative w-full h-3 bg-gray-50 dark:bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ease-out ${isReached ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.4)]'
                                                }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                        {!isReached && percentage > 0 && (
                                            <div className="absolute top-0 left-0 w-full h-full animate-pulse-slow bg-white/10" style={{ width: `${percentage}%` }} />
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                                        <span>{percentage.toFixed(0)}% Maturity</span>
                                        {isReached && (
                                            <span className="flex items-center text-emerald-600">
                                                <Sparkles className="w-3 h-3 mr-1" />
                                                Milestone Reached
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-24 text-center">
                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Target className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">No objectives initialized</h3>
                        <p className="text-sm font-bold text-gray-400 mt-2 max-w-sm mx-auto">
                            Transform your dreams into executable wealth goals by defining targets and horizons
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
