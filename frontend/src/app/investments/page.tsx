'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddSubscriptionModal from '@/components/AddSubscriptionModal';
import AddSIPModal from '@/components/AddSIPModal';
import * as T from '@/types';
import { subscriptionsApi, sipInvestmentsApi, analyticsApi } from '@/lib/api';
import {
    Plus, TrendingUp, Trash2,
    Briefcase, Zap, ShieldCheck
} from 'lucide-react';

export default function InvestmentsPage() {
    const [subscriptions, setSubscriptions] = useState<T.Subscription[]>([]);
    const [sips, setSips] = useState<T.SIPInvestment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modals
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [isSipModalOpen, setIsSipModalOpen] = useState(false);

    // Simulation
    const [targetAmount, setTargetAmount] = useState(1000000);
    const [monthlyFuel, setMonthlyFuel] = useState(5000);
    const [simulation, setSimulation] = useState<T.GoalSimulation | null>(null);
    const [isSimulating, setIsSimulating] = useState(false);

    const fetchData = React.useCallback(async () => {
        try {
            const [subRes, sipRes] = await Promise.all([
                subscriptionsApi.list(),
                sipInvestmentsApi.list()
            ]);
            setSubscriptions(subRes.data);
            setSips(sipRes.data);
        } catch (error) {
            console.error('Failed to fetch investment data', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const runSimulation = React.useCallback(async () => {
        setIsSimulating(true);
        try {
            const res = await analyticsApi.goalSimulation({
                target_amount: targetAmount,
                monthly_contribution: monthlyFuel
            });
            setSimulation(res.data);
        } catch (error) {
            console.error('Simulation failed', error);
        } finally {
            setIsSimulating(false);
        }
    }, [targetAmount, monthlyFuel]);

    useEffect(() => {
        fetchData();
        runSimulation();
    }, [fetchData, runSimulation]);

    const deleteSubscription = async (id: string) => {
        if (!confirm('Cancel this subscription?')) return;
        try {
            await subscriptionsApi.delete(id);
            fetchData();
        } catch (error) {
            console.error('Failed to delete subscription', error);
        }
    };

    const deleteSIP = async (id: string) => {
        if (!confirm('Stop this SIP?')) return;
        try {
            await sipInvestmentsApi.delete(id);
            fetchData();
        } catch (error) {
            console.error('Failed to delete SIP', error);
        }
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="animate-pulse space-y-8 p-10">
                    <div className="h-10 w-1/4 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-3xl" />
                        <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-3xl" />
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white uppercase tracking-tighter">Wealth Engines</h1>
                    <p className="text-gray-500 font-bold mt-1 tracking-tight">Active subscriptions and systematic investment protocols</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setIsSubModalOpen(true)}
                        className="flex items-center px-6 py-3 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl hover:scale-105 active:scale-95"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Subscription
                    </button>
                    <button
                        onClick={() => setIsSipModalOpen(true)}
                        className="flex items-center px-6 py-3 bg-emerald-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-emerald-700 transition-all shadow-xl hover:scale-105 active:scale-95"
                    >
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Initialize SIP
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Subscriptions Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Recurring Liabilities</h3>
                        <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 text-[10px] font-black rounded-full uppercase tracking-widest">
                            {subscriptions.length} Active
                        </span>
                    </div>

                    <div className="space-y-4">
                        {subscriptions.map((sub) => (
                            <div key={sub.id} className="premium-card p-6 group hover:translate-x-2 transition-transform">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                            <Zap className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{sub.name}</p>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                                Next Billing: {new Date(sub.next_billing_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-lg font-black text-gray-900 dark:text-white">${Number(sub.amount).toFixed(2)}</p>
                                            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{sub.billing_cycle}</p>
                                        </div>
                                        <button
                                            onClick={() => deleteSubscription(sub.id)}
                                            className="p-2 text-gray-300 hover:text-rose-600 transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SIP Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Wealth Accumulators</h3>
                        <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-[10px] font-black rounded-full uppercase tracking-widest">
                            {sips.length} Operational
                        </span>
                    </div>

                    <div className="space-y-4">
                        {sips.map((sip) => (
                            <div key={sip.id} className="premium-card p-6 bg-gradient-to-br from-white to-emerald-50/30 dark:from-gray-900 dark:to-emerald-900/5 group hover:translate-x-2 transition-transform">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                            <TrendingUp className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{sip.investment_name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Valuation: ${Number(sip.current_valuation).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-lg font-black text-emerald-600">${Number(sip.monthly_amount).toFixed(0)}</p>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Per Month</p>
                                        </div>
                                        <button
                                            onClick={() => deleteSIP(sip.id)}
                                            className="p-2 text-gray-300 hover:text-rose-600 transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Simulation Block */}
            <div className="mt-16 premium-card p-10 bg-gray-900 overflow-hidden relative">
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                    <div>
                        <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-4">Goal Projection Engine</h3>
                        <p className="text-gray-400 font-bold">Simulate your path to financial freedom. Our engine calculates growth trajectories based on your current velocity.</p>

                        {simulation && (
                            <div className="mt-8 grid grid-cols-2 gap-6 bg-white/5 p-6 rounded-2xl border border-white/10">
                                <div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Time Horizon</p>
                                    <p className="text-3xl font-black text-white">{simulation.months_to_target} <span className="text-sm opacity-40">Months</span></p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Terminal Date</p>
                                    <p className="text-xl font-black text-white">
                                        {simulation.projected_completion_date ? new Date(simulation.projected_completion_date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '---'}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-6 mt-8">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                                <span className="text-xs font-black text-white uppercase tracking-widest">Deterministic</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-orange-400" />
                                <span className="text-xs font-black text-white uppercase tracking-widest">Real-time</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-3 block">Target Threshold ($)</label>
                                <input
                                    type="number"
                                    value={targetAmount}
                                    onChange={(e) => setTargetAmount(Number(e.target.value))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-3 block">Monthly Fuel ($)</label>
                                <input
                                    type="number"
                                    value={monthlyFuel}
                                    onChange={(e) => setMonthlyFuel(Number(e.target.value))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-colors"
                                />
                            </div>
                            <button
                                onClick={runSimulation}
                                disabled={isSimulating}
                                className="w-full py-4 bg-indigo-600 text-white font-black uppercase text-xs tracking-[0.3em] rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900/50 disabled:opacity-50"
                            >
                                {isSimulating ? 'Processing...' : 'Run Simulation'}
                            </button>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-10 opacity-5 grayscale">
                    <Briefcase className="w-64 h-64" />
                </div>
            </div>

            <AddSubscriptionModal
                isOpen={isSubModalOpen}
                onClose={() => setIsSubModalOpen(false)}
                onSuccess={fetchData}
            />
            <AddSIPModal
                isOpen={isSipModalOpen}
                onClose={() => setIsSipModalOpen(false)}
                onSuccess={fetchData}
            />
        </DashboardLayout>
    );
}
