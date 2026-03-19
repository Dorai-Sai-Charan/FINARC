'use client';

import React, { useState } from 'react';
import { X, Calendar, Briefcase } from 'lucide-react';
import { sipInvestmentsApi } from '@/lib/api';

interface AddSIPModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AddSIPModal({ isOpen, onClose, onSuccess }: AddSIPModalProps) {
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [valuation, setValuation] = useState('');
    const [startDate, setStartDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await sipInvestmentsApi.create({
                investment_name: name,
                monthly_amount: parseFloat(amount),
                current_valuation: parseFloat(valuation) || 0,
                start_date: new Date(startDate).toISOString(),
                is_active: true
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to add SIP', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between p-8 border-b border-gray-50 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Initiate Protocol</h2>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Start systematic investment path</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-2xl transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Asset Designation</label>
                        <div className="relative group">
                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-600" />
                            <input
                                type="text"
                                placeholder="e.g. S&P 500 Index, Bitcoin SIP"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-emerald-600 font-bold text-sm transition-all"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Monthly Flow ($)</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-emerald-600 font-black text-lg transition-all"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Principal ($)</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-emerald-600 font-black text-lg transition-all"
                                value={valuation}
                                onChange={(e) => setValuation(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">Inception Date</label>
                        <div className="relative group">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-600" />
                            <input
                                type="date"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none focus:bg-white dark:focus:bg-gray-950 focus:border-emerald-600 font-bold text-sm transition-all"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 bg-emerald-600 text-white font-black uppercase text-xs tracking-[0.2em] rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                    >
                        {isSubmitting ? 'Activating...' : 'Begin Accumulation'}
                    </button>
                </form>
            </div>
        </div>
    );
}
