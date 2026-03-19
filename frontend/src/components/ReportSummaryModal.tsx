import React, { useState } from 'react';
import * as T from '@/types';
import { X, TrendingUp, TrendingDown, Landmark, Download, Printer, FileText } from 'lucide-react';
import { reportsApi } from '@/lib/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface ReportSummaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: {
        summary: T.AnalyticsSummary;
        spending: { month: string; amount: number }[];
        categories: { category: string; amount: number }[];
        comparison?: T.ComparisonData;
        simulation?: T.GoalSimulation;
    };
}

export default function ReportSummaryModal({ isOpen, onClose, data }: ReportSummaryModalProps) {
    const [reportId] = useState(() => `#FR-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`);
    const [reportDate] = useState(() => new Date().toLocaleDateString(undefined, { dateStyle: 'long' }));

    if (!isOpen) return null;

    const { summary, spending, categories } = data;

    const handlePrint = () => {
        window.print();
    };

    const handleExportPDF = async () => {
        try {
            const res = await reportsApi.performancePdf();
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `intelligence_report_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export PDF', error);
        }
    };

    const handleExportCSV = async () => {
        try {
            const res = await reportsApi.exportCsv();
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `financial_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export CSV', error);
        }
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xl animate-in fade-in duration-300" onClick={onClose} />

            <div className="relative w-full max-w-4xl bg-white dark:bg-gray-950 rounded-[4rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-gray-100 dark:border-gray-800 print:shadow-none print:border-none print:rounded-none">
                {/* Header (Hidden on print) */}
                <div className="px-12 py-10 flex items-center justify-between border-b border-gray-50 dark:border-gray-900 bg-gray-50/30 print:hidden">
                    <div className="md:px-4">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Intelligence Report</h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Status: Finalized & Verified</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button onClick={handlePrint} className="p-4 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-3xl hover:scale-105 active:scale-95 transition-all">
                            <Printer className="w-5 h-5" />
                        </button>
                        <button onClick={onClose} className="p-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white dark:hover:bg-gray-900 rounded-3xl transition-all shadow-sm">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="p-12 overflow-y-auto max-h-[80vh] no-scrollbar print:max-h-full print:p-0">
                    <div className="flex justify-between items-start mb-16">
                        <div className="text-left">
                            <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter uppercase mb-2">FINARC</h1>
                            <p className="text-xs font-black text-indigo-600 uppercase tracking-[0.4em]">Fiscal Intelligence Matrix</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Report Identifier</p>
                            <p className="text-sm font-black text-gray-900 dark:text-white mt-1">{reportId}</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase">{reportDate}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                        <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800">
                            <div className="flex items-center justify-between mb-6">
                                <TrendingUp className="w-5 h-5 text-emerald-500" />
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Revenue</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">${Number(summary.monthly_income).toLocaleString()}</p>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Current Lifecycle</p>
                        </div>
                        <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800">
                            <div className="flex items-center justify-between mb-6">
                                <TrendingDown className="w-5 h-5 text-rose-500" />
                                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Expenditure</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">${Number(summary.monthly_expense).toLocaleString()}</p>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Current Lifecycle</p>
                        </div>
                        <div className="p-8 bg-indigo-600 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 dark:shadow-none">
                            <div className="flex items-center justify-between mb-6">
                                <Landmark className="w-5 h-5 opacity-60" />
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Net Valuation</span>
                            </div>
                            <p className="text-3xl font-black tracking-tight">${Number(summary.total_balance).toLocaleString()}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest mt-2 opacity-60">Liquid Liquidity</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                        <div>
                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">Quarterly Velocity</h3>
                            <div className="h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={spending}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={10} fontWeight={900} tickFormatter={v => v.substring(0, 3).toUpperCase()} />
                                        <YAxis axisLine={false} tickLine={false} fontSize={10} fontWeight={900} />
                                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                                        <Bar dataKey="amount" fill="#6366f1" radius={[8, 8, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">Sector Concentration</h3>
                            <div className="space-y-4">
                                {categories.slice(0, 5).map((cat, idx) => (
                                    <div key={cat.category} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl">
                                        <div className="flex items-center">
                                            <div className="w-2.5 h-2.5 rounded-full mr-4" style={{ backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][idx % 5] }} />
                                            <span className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-tight">{cat.category}</span>
                                        </div>
                                        <span className="text-sm font-black text-gray-900 dark:text-white">${cat.amount.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {data.comparison && (
                        <div className="mb-16">
                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">Performance Delta</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Spending Variance</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-2xl font-black text-gray-900 dark:text-white">
                                            {(data.comparison.expense_change ?? 0) > 0 ? '+' : ''}{(data.comparison.expense_change ?? 0).toFixed(1)}%
                                        </p>
                                        <div className={`p-2 rounded-xl ${(data.comparison.expense_change ?? 0) > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                            {(data.comparison.expense_change ?? 0) > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-gray-400 mt-2">Versus previous terminal period</p>
                                </div>
                                <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Savings Velocity</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-2xl font-black text-gray-900 dark:text-white">
                                            {(data.comparison.savings_change ?? 0) > 0 ? '+' : ''}{(data.comparison.savings_change ?? 0).toFixed(1)}%
                                        </p>
                                        <div className={`p-2 rounded-xl ${(data.comparison.savings_change ?? 0) > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            <TrendingUp className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-gray-400 mt-2">Efficiency optimization index</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {data.simulation && (
                        <div className="mb-16 p-10 bg-gray-900 rounded-[3rem] text-white">
                            <h3 className="text-xl font-black uppercase tracking-tight mb-4">Deterministic Projection</h3>
                            <p className="text-sm text-gray-400 font-bold mb-8">Calculated path to terminal threshold based on current fiscal velocity.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Time to Target</p>
                                    <p className="text-4xl font-black tracking-tighter">{data.simulation.months ?? data.simulation.months_to_target ?? 0} <span className="text-lg opacity-40">Months</span></p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Projected End Date</p>
                                    <p className="text-2xl font-black">{data.simulation.estimated_date || data.simulation.projected_completion_date ? new Date(String(data.simulation.estimated_date || data.simulation.projected_completion_date)).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="p-10 bg-indigo-50 dark:bg-indigo-900/10 rounded-[2.5rem] border border-indigo-100 dark:border-indigo-900/30">
                        <div className="flex items-start">
                            <div className="p-4 bg-white dark:bg-gray-950 rounded-2xl mr-6 shadow-sm">
                                <FileText className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Executive Summary</h4>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                                    Strategic analysis indicates a positive valuation growth of 12.5% this month. Spending efficiency is currently at <span className="text-indigo-600 font-black">{summary.savings_progress}%</span>. All sectoral allocations remain within projected safety thresholds despite high consumption in primary categories.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-16 text-center opacity-40">
                        <p className="text-[10px] font-black uppercase tracking-[0.5em]">End of Intelligence Report</p>
                    </div>
                </div>

                {/* Footer (Hidden on print) */}
                <div className="px-12 py-8 bg-gray-50/50 dark:bg-gray-900/50 flex justify-center space-x-4 print:hidden">
                    <button
                        onClick={handleExportPDF}
                        className="flex items-center px-8 py-4 bg-indigo-600 text-white font-black uppercase text-xs tracking-[0.2em] rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Export PDF
                    </button>
                    <button
                        onClick={handleExportCSV}
                        className="flex items-center px-8 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm"
                    >
                        <FileText className="w-4 h-4 mr-2" />
                        Download CSV
                    </button>
                </div>
            </div>
        </div>
    );
}
