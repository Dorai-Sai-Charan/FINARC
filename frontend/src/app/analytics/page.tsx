'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import * as T from '@/types';
import { analyticsApi } from '@/lib/api';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Cell
} from 'recharts';
import { TrendingUp, BarChart3, Binary, ArrowUpRight, Activity } from 'lucide-react';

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
            <div className="bg-white dark:bg-gray-900 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-2xl backdrop-blur-xl bg-white/90 dark:bg-gray-950/90">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{label}</p>
                {payload.map((p, i: number) => (
                    <div key={i} className="flex items-center space-x-3 mt-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || (p.payload as { fill?: string })?.fill }} />
                        <span className="text-sm font-black text-gray-900 dark:text-white">
                            ${Number(p.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default function AnalyticsPage() {
    const [spendingData, setSpendingData] = useState<{ month: string; amount: number }[]>([]);
    const [categoryData, setCategoryData] = useState<{ category: string; amount: number }[]>([]);
    const [summary, setSummary] = useState<T.AnalyticsSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [spendRes, catRes, sumRes] = await Promise.all([
                    analyticsApi.spending(),
                    analyticsApi.categories(),
                    analyticsApi.summary()
                ]);
                setSpendingData(spendRes.data);
                setCategoryData(catRes.data);
                setSummary(sumRes.data);
            } catch (error) {
                console.error('Failed to fetch analytics data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">
                        Intelligence Engine
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">
                        Extracting actionable insights from your fiscal telemetry
                    </p>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-100/50 dark:border-indigo-400/20">
                        <span className="text-xs font-black uppercase tracking-widest">Real-time sync</span>
                    </div>
                    <div className="p-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                        <Activity className="w-5 h-5 text-gray-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-10">
                {/* Monthly Trend Area Chart */}
                <div className="group p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl">
                    <div className="flex justify-between items-start mb-10">
                        <div className="flex items-center space-x-4">
                            <div className="p-4 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400 rounded-2xl">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Capital Velocity</h3>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1.5">Monthly cash flow propagation</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2 text-emerald-500 bg-emerald-50 dark:bg-emerald-900/10 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-400/10">
                            <ArrowUpRight className="w-4 h-4" />
                            <span className="text-xs font-black">+12.4%</span>
                        </div>
                    </div>

                    <div className="h-[400px]">
                        {loading ? (
                            <div className="w-full h-full bg-gray-50 dark:bg-gray-800 rounded-3xl animate-pulse" />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={spendingData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorSpendAnalytic" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis
                                        dataKey="month"
                                        stroke="#9ca3af"
                                        fontSize={10}
                                        fontFamily="inherit"
                                        fontWeight={800}
                                        tickLine={false}
                                        axisLine={false}
                                        dy={10}
                                        style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                    />
                                    <YAxis
                                        stroke="#9ca3af"
                                        fontSize={10}
                                        fontFamily="inherit"
                                        fontWeight={800}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `$${value}`}
                                    />
                                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#4f46e5', strokeWidth: 2, strokeDasharray: '4 4' }} />
                                    <Area
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#4f46e5"
                                        fillOpacity={1}
                                        fill="url(#colorSpendAnalytic)"
                                        strokeWidth={4}
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Category Comparison Bar Chart */}
                    <div className="p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl">
                        <div className="flex items-center space-x-4 mb-10">
                            <div className="p-4 bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400 rounded-2xl">
                                <BarChart3 className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Sector Allocation</h3>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1.5">Distribution across fiscal verticals</p>
                            </div>
                        </div>

                        <div className="h-80">
                            {loading ? (
                                <div className="w-full h-full bg-gray-50 dark:bg-gray-800 rounded-3xl animate-pulse" />
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" opacity={0.5} />
                                        <XAxis type="number" hide />
                                        <YAxis
                                            dataKey="category"
                                            type="category"
                                            stroke="#9ca3af"
                                            fontSize={10}
                                            fontFamily="inherit"
                                            fontWeight={800}
                                            tickLine={false}
                                            axisLine={false}
                                            width={100}
                                            style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                        />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }} />
                                        <Bar dataKey="amount" fill="#4f46e5" radius={[0, 8, 8, 0]} barSize={24} animationDuration={1500}>
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4f46e5' : '#818cf8'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* Income vs Expense Bar Chart */}
                    <div className="p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center space-x-4">
                                <div className="p-4 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-2xl">
                                    <Binary className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Fiscal Balance</h3>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1.5">Inflow vs Outflow divergence</p>
                                </div>
                            </div>
                        </div>

                        <div className="h-80">
                            {loading ? (
                                <div className="w-full h-full bg-gray-50 dark:bg-gray-800 rounded-3xl animate-pulse" />
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={[
                                        { name: 'Inflow', amount: summary?.monthly_income || 0, fill: '#10b981' },
                                        { name: 'Outflow', amount: summary?.monthly_expense || 0, fill: '#f43f5e' }
                                    ]} margin={{ top: 20, bottom: 20 }}>
                                        <XAxis
                                            dataKey="name"
                                            stroke="#9ca3af"
                                            fontSize={10}
                                            fontFamily="inherit"
                                            fontWeight={800}
                                            tickLine={false}
                                            axisLine={false}
                                            style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                        />
                                        <YAxis hide />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                        <Bar dataKey="amount" radius={[12, 12, 12, 12]} barSize={80} animationDuration={1500}>
                                            <Cell fill="#10b981" />
                                            <Cell fill="#f43f5e" />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {!loading && (
                            <div className="mt-6 flex items-center justify-center space-x-6">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Surplus</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-rose-500" />
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Deficit</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
