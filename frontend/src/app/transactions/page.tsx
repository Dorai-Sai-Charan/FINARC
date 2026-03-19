'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddTransactionModal from '@/components/AddTransactionModal';
import { transactionsApi, accountsApi, financeApi, reportsApi } from '@/lib/api';
import * as T from '@/types';
import * as XLSX from 'xlsx';
import {
    Search, Download, Plus,
    ArrowUpRight, ArrowDownLeft, Trash2, Edit2,
    ChevronDown, FileText, FileSpreadsheet, Code, X
} from 'lucide-react';

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<T.Transaction[]>([]);
    const [accounts, setAccounts] = useState<T.Account[]>([]);
    const [categories, setCategories] = useState<T.Category[]>([]);
    const [goals, setGoals] = useState<T.Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const exportRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Filtering State
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [tagsFilter, setTagsFilter] = useState('');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (searchTerm) params.search = searchTerm;
            if (statusFilter) params.status = statusFilter;
            if (tagsFilter) params.tags = tagsFilter;
            if (dateRange.start) params.start_date = new Date(dateRange.start).toISOString();
            if (dateRange.end) params.end_date = new Date(dateRange.end).toISOString();

            const [transRes, accRes, catRes, goalRes] = await Promise.all([
                transactionsApi.list(params),
                accountsApi.list(),
                financeApi.categories(),
                financeApi.goals()
            ]);
            setTransactions(transRes.data);
            setAccounts(accRes.data);
            setCategories(catRes.data);
            setGoals(goalRes.data);
        } catch (error) {
            console.error('Failed to fetch transactions', error);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, statusFilter, tagsFilter, dateRange]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchData();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [fetchData]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
                setIsExportDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this transaction?')) {
            try {
                await transactionsApi.delete(id);
                fetchData();
            } catch (error) {
                console.error('Failed to delete transaction', error);
            }
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !accounts[0]?.id) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('account_id', accounts[0].id);
        formData.append('file_type', file.name.endsWith('.csv') ? 'csv' : 'excel');

        try {
            setLoading(true);
            await transactionsApi.import(formData);
            fetchData();
        } catch (error) {
            console.error('Import failed', error);
            alert('Import failed. Please verify the file format.');
        } finally {
            setLoading(false);
        }
    };

    const exportData = (format: 'csv' | 'xlsx' | 'pdf' | 'json') => {
        if (transactions.length === 0) return;
        const filename = `finarc_ledger_${new Date().toISOString().split('T')[0]}`;

        if (format === 'csv') {
            handleBackendCSV();
        } else if (format === 'json') {
            const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('href', url);
            a.setAttribute('download', `${filename}.json`);
            a.click();
        } else if (format === 'xlsx') {
            const dataToExport = transactions.map(t => ({
                Date: new Date(t.created_at).toLocaleDateString(),
                Description: t.description,
                Category: t.category_name,
                Account: t.account_name,
                Type: t.type,
                Amount: Number(t.amount).toFixed(2),
                Status: t.status
            }));
            const ws = XLSX.utils.json_to_sheet(dataToExport);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Transactions");
            XLSX.writeFile(wb, `${filename}.xlsx`);
        } else if (format === 'pdf') {
            handleBackendPDF();
        }
        setIsExportDropdownOpen(false);
    };

    const handleBackendCSV = async () => {
        try {
            const res = await reportsApi.exportCsv();
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `financial_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) { console.error('Failed to export CSV', error); }
    };

    const handleBackendPDF = async () => {
        try {
            const res = await reportsApi.transactionsPdf();
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `transaction_ledger_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) { console.error('Failed to export PDF', error); }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white uppercase">Transaction Ledger</h1>
                    <p className="text-gray-500 font-bold mt-1 tracking-tight">Deep inspection and orchestration of fiscal records</p>
                </div>

                <div className="flex items-center space-x-3">
                    <input type="file" className="hidden" ref={fileInputRef} onChange={handleImport} accept=".csv,.xlsx,.xls" />
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center px-6 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                        <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-500" />
                        Import
                    </button>

                    <div className="relative" ref={exportRef}>
                        <button onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)} className="flex items-center px-6 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                            <Download className="w-4 h-4 mr-2" /> Export
                            <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${isExportDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-2xl z-50 p-2 animate-in fade-in zoom-in-95 duration-200">
                                <button onClick={() => exportData('csv')} className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-2xl transition-all text-left">
                                    <FileText className="w-4 h-4 mr-3 text-indigo-500" /> CSV Format
                                </button>
                                <button onClick={() => exportData('xlsx')} className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-2xl transition-all text-left">
                                    <FileSpreadsheet className="w-4 h-4 mr-3 text-emerald-500" /> Excel Sheet
                                </button>
                                <button onClick={() => exportData('pdf')} className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-2xl transition-all text-left">
                                    <FileText className="w-4 h-4 mr-3 text-rose-500" /> PDF Document
                                </button>
                                <div className="h-px bg-gray-50 dark:bg-gray-900 my-1 mx-2" />
                                <button onClick={() => exportData('json')} className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-2xl transition-all text-left">
                                    <Code className="w-4 h-4 mr-3 text-amber-500" /> JSON Data
                                </button>
                            </div>
                        )}
                    </div>

                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-6 py-3 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none hover:scale-105 active:scale-95">
                        <Plus className="w-5 h-5 mr-2" /> Initiate
                    </button>
                </div>
            </div>

            <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} accounts={accounts} categories={categories} goals={goals} onSuccess={fetchData} />

            <div className="bg-white dark:bg-gray-950 rounded-[3rem] shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-900 bg-gray-50/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search records..." className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <select className="px-6 py-3.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] focus:ring-2 focus:ring-indigo-500 shadow-sm appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="">Status: All</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="PENDING">Pending</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                        <select className="px-6 py-3.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] focus:ring-2 focus:ring-indigo-500 shadow-sm appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all" value={tagsFilter} onChange={(e) => setTagsFilter(e.target.value)}>
                            <option value="">Tag: All</option>
                            <option value="essential">Essential</option>
                            <option value="luxury">Luxury</option>
                            <option value="subscription">Subscription</option>
                            <option value="investment">Investment</option>
                            <option value="business">Business</option>
                        </select>

                        <div className="flex items-center space-x-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl px-4 py-2 shadow-sm">
                            <input type="date" className="bg-transparent text-xs font-black uppercase text-gray-600 dark:text-gray-400 focus:outline-none" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} />
                            <span className="text-gray-300 text-xs font-black">TO</span>
                            <input type="date" className="bg-transparent text-xs font-black uppercase text-gray-600 dark:text-gray-400 focus:outline-none" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} />
                            {(dateRange.start || dateRange.end) && (
                                <button onClick={() => setDateRange({ start: '', end: '' })} className="p-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                                    <X className="w-3 h-3 text-gray-400" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50">
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Matrix ID</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Operation</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Sector</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Valuation</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Timestamp</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                            {loading ? (
                                [1, 2, 3, 4, 5].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={7} className="px-8 py-6"><div className="h-6 bg-gray-50 dark:bg-gray-800 rounded-xl w-full" /></td>
                                    </tr>
                                ))
                            ) : transactions.length > 0 ? (
                                transactions.map((t) => (
                                    <tr key={t.id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                                        <td className="px-8 py-6 whitespace-nowrap"><span className="text-[10px] font-black text-gray-400 font-mono">#{t.id.substring(0, 8).toUpperCase()}</span></td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className={`p-3 rounded-2xl mr-4 group-hover:scale-110 transition-transform ${t.type === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                    {t.type === 'DEPOSIT' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                                </div>
                                                <span className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{t.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap"><span className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black text-gray-500 uppercase tracking-widest">{t.category_name}</span></td>
                                        <td className="px-8 py-6 whitespace-nowrap"><span className={`text-sm font-black ${t.type === 'DEPOSIT' ? 'text-emerald-600' : 'text-gray-900 dark:text-white'}`}>{t.type === 'DEPOSIT' ? '+' : '-'}${Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></td>
                                        <td className="px-8 py-6 whitespace-nowrap"><span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${t.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : t.status === 'PENDING' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>{t.status}</span></td>
                                        <td className="px-8 py-6 whitespace-nowrap"><span className="text-xs font-bold text-gray-400">{new Date(t.created_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</span></td>
                                        <td className="px-8 py-6 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"><Edit2 className="w-4 h-4" /></button>
                                                <button onClick={() => handleDelete(t.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-8 py-24 text-center">
                                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner"><Search className="w-10 h-10 text-gray-300" /></div>
                                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">No records detected</h3>
                                        <p className="text-sm font-bold text-gray-400 mt-2 max-w-sm mx-auto tracking-tight">Adjust your matrix filters or initialize a new record.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
