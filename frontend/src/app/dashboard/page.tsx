'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import CalendarComponent from '@/components/Calendar';
import ReportSummaryModal from '@/components/ReportSummaryModal';
import HealthScoreWidget from '@/components/HealthScoreWidget';
import SpendingHeatmap from '@/components/SpendingHeatmap';
import { useAuth } from '@/context/AuthContext';
import { analyticsApi, notificationsApi, transactionsApi } from '@/lib/api';
import * as T from '@/types';
import {
    TrendingUp, TrendingDown, Landmark, ArrowUpRight, Search,
    Bell, AlertCircle, Clock, CheckCircle2
} from 'lucide-react';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function DashboardPage() {
    const { user } = useAuth();
    const [summary, setSummary] = useState<T.AnalyticsSummary>({
        total_balance: 0,
        monthly_income: 0,
        monthly_expense: 0,
        savings_progress: 0
    });
    const [healthScore, setHealthScore] = useState<T.HealthScore | null>(null);
    const [netWorthData, setNetWorthData] = useState<T.NetWorthPoint[]>([]);
    const [heatmapData, setHeatmapData] = useState<T.HeatmapPoint[]>([]);
    const [comparisonData, setComparisonData] = useState<T.ComparisonData | undefined>(undefined);
    const [simulationData, setSimulationData] = useState<T.GoalSimulation | undefined>(undefined);
    const [spendingData, setSpendingData] = useState<{ month: string; amount: number }[]>([]);
    const [categoryData, setCategoryData] = useState<{ category: string; amount: number }[]>([]);
    const [notifications, setNotifications] = useState<T.Notification[]>([]);
    const [recentForDate, setRecentForDate] = useState<T.Transaction[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    const fetchData = async () => {
        try {
            const [sumRes, healthRes, netWorthRes, heatmapRes, compRes, simRes, spendRes, catRes, notifRes] = await Promise.all([
                analyticsApi.summary(),
                analyticsApi.healthScore(),
                analyticsApi.netWorthCurve(),
                analyticsApi.dailyHeatmap(),
                analyticsApi.comparison(),
                analyticsApi.goalSimulation({ target_amount: 1000000, monthly_contribution: 5000 }),
                analyticsApi.spending(),
                analyticsApi.categories(),
                notificationsApi.list()
            ]);
            setSummary(sumRes.data);
            setHealthScore(healthRes.data);
            setNetWorthData(netWorthRes.data);
            setHeatmapData(heatmapRes.data);
            setComparisonData(compRes.data);
            setSimulationData(simRes.data);
            setSpendingData(spendRes.data);
            setCategoryData(catRes.data);
            setNotifications(notifRes.data || []);
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDateSelect = async (date: Date) => {
        setSelectedDate(date);
        try {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            const res = await transactionsApi.list({
                start_date: startOfDay.toISOString(),
                end_date: endOfDay.toISOString()
            });
            setRecentForDate(res.data);
        } catch (error) {
            console.error('Failed to fetch activity for date', error);
        }
    };

    const handleGetReport = () => {
        setIsReportModalOpen(true);
    };

    const markAsRead = async (id: string) => {
        try {
            await notificationsApi.markAsRead(id);
            setNotifications(prev => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    };

    interface CustomTooltipProps {
        active?: boolean;
        payload?: {
            value: number | string;
            payload: Record<string, unknown>;
            color?: string;
            fill?: string;
        }[];
        label?: string;
    }

    const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-gray-800 p-4 border border-gray-100 dark:border-gray-700 shadow-xl rounded-2xl animate-in fade-in zoom-in duration-200">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                        ${Number(payload[0]?.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                </div>
            );
        }
        return null;
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="space-y-8 animate-pulse p-10">
                    <div className="h-20 w-1/3 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 dark:bg-gray-800 rounded-3xl" />)}
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <ReportSummaryModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                data={{
                    summary,
                    spending: spendingData,
                    categories: categoryData,
                    comparison: comparisonData,
                    simulation: simulationData
                }}
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white uppercase">
                        Insights Overview
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-bold mt-1 tracking-tight">
                        Orchestrating financial intelligence for <span className="text-indigo-600 dark:text-indigo-400">{user?.first_name || 'Chief Command'}</span>
                    </p>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={handleGetReport}
                        className="flex items-center px-6 py-3 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95"
                    >
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Execute Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
                <div className="lg:col-span-4 h-full">
                    {healthScore && (
                        <HealthScoreWidget
                            score={healthScore.score}
                            breakdown={healthScore.breakdown}
                        />
                    )}
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Liquid Wealth"
                        value={`$${Number(summary.total_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
                        icon={Landmark}
                        colorScheme="indigo"
                        trend="+12.5%"
                        trendUp={true}
                    />
                    <StatCard
                        title="Revenue"
                        value={`$${Number(summary.monthly_income || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
                        icon={TrendingUp}
                        trend="Income"
                        trendUp={true}
                        colorScheme="green"
                    />
                    <StatCard
                        title="Spending"
                        value={`$${Number(summary.monthly_expense || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
                        icon={TrendingDown}
                        trend="Expense"
                        trendUp={false}
                        colorScheme="red"
                    />
                    <div className="md:col-span-3 premium-card p-10">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Net Worth Curve</h3>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Growth progression trajectory</p>
                            </div>
                        </div>

                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={netWorthData}>
                                    <defs>
                                        <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis
                                        dataKey="date"
                                        stroke="#94a3b8"
                                        fontSize={10}
                                        fontWeight={900}
                                        tickLine={false}
                                        axisLine={false}
                                        dy={15}
                                        tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    />
                                    <YAxis
                                        stroke="#94a3b8"
                                        fontSize={10}
                                        fontWeight={900}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => `$${val}`}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="balance"
                                        stroke="#8b5cf6"
                                        strokeWidth={5}
                                        fillOpacity={1}
                                        fill="url(#colorNetWorth)"
                                        animationDuration={2000}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
                <div className="lg:col-span-8 space-y-8">
                    <SpendingHeatmap data={heatmapData} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="premium-card p-8">
                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6">Allocation</h3>
                            <div className="h-[250px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={75}
                                            outerRadius={95}
                                            paddingAngle={10}
                                            dataKey="amount"
                                            nameKey="category"
                                            stroke="none"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomTooltip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Total</p>
                                    <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
                                        ${categoryData.reduce((acc: number, curr: { amount: number }) => acc + curr.amount, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="premium-card p-8 flex flex-col">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Reminders</h3>
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
                                    <Bell className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex-1 space-y-4 overflow-y-auto no-scrollbar max-h-[250px]">
                                {notifications.length > 0 ? (
                                    notifications.map((n: T.Notification) => (
                                        <div key={n.id} className={`flex items-start p-3 rounded-2xl border transition-all ${n.is_read ? 'bg-gray-50/50 dark:bg-gray-800/20 border-transparent opacity-60' : 'bg-white dark:bg-gray-900 border-indigo-50 dark:border-indigo-900/40 shadow-sm'}`}>
                                            <div className={`p-2 rounded-xl mr-3 ${n.type === 'ALERT' ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                                {n.type === 'ALERT' ? <AlertCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-xs font-black text-gray-900 dark:text-white uppercase leading-tight">{n.title}</p>
                                                <p className="text-[10px] font-bold text-gray-400 mt-1 leading-snug">{n.description}</p>
                                                {!n.is_read && (
                                                    <button onClick={() => markAsRead(n.id)} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mt-2 hover:underline">Dismiss</button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 opacity-30">
                                        <CheckCircle2 className="w-8 h-8 mb-3" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-center">Protocol Synchronized</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    <CalendarComponent
                        onDateSelect={handleDateSelect}
                        activeDates={spendingData.map((d: { month: string }) => d.month)}
                    />

                    <div className="premium-card p-8 min-h-[400px]">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Activity Stream</h3>
                            {selectedDate && (
                                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full uppercase tracking-widest">
                                    {selectedDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}
                                </span>
                            )}
                        </div>

                        <div className="space-y-6">
                            {recentForDate.length > 0 ? (
                                recentForDate.map((t: T.Transaction) => (
                                    <div key={t.id} className="flex items-center justify-between group">
                                        <div className="flex items-center">
                                            <div className={`p-3 rounded-2xl mr-4 group-hover:scale-110 transition-transform ${t.type === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                <ArrowUpRight className={`w-4 h-4 ${t.type === 'DEPOSIT' ? 'rotate-180' : ''}`} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-gray-900 dark:text-white uppercase">{t.description}</p>
                                                <p className="text-[10px] font-bold text-gray-400 mt-0.5">{t.category_name}</p>
                                            </div>
                                        </div>
                                        <p className={`text-sm font-black ${t.type === 'DEPOSIT' ? 'text-emerald-600' : 'text-gray-900 dark:text-white'}`}>
                                            {t.type === 'DEPOSIT' ? '+' : '-'}${Number(t.amount).toLocaleString()}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 opacity-20">
                                    <Search className="w-10 h-10 mb-4" />
                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-center">No signals detected</p>
                                    <p className="text-[10px] font-bold mt-2">Select a date to inspect history</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
