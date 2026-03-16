'use client';

import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
    colorScheme: 'blue' | 'green' | 'red' | 'indigo' | 'orange';
}

const schemes = {
    blue: {
        bg: 'bg-blue-50 dark:bg-blue-900/10',
        icon: 'text-blue-600 dark:text-blue-400',
        gradient: 'from-blue-600 to-blue-700',
        shadow: 'shadow-blue-100 dark:shadow-none'
    },
    green: {
        bg: 'bg-emerald-50 dark:bg-emerald-900/10',
        icon: 'text-emerald-600 dark:text-emerald-400',
        gradient: 'from-emerald-600 to-emerald-700',
        shadow: 'shadow-emerald-100 dark:shadow-none'
    },
    red: {
        bg: 'bg-rose-50 dark:bg-rose-900/10',
        icon: 'text-rose-600 dark:text-rose-400',
        gradient: 'from-rose-600 to-rose-700',
        shadow: 'shadow-rose-100 dark:shadow-none'
    },
    indigo: {
        bg: 'bg-indigo-50 dark:bg-indigo-900/10',
        icon: 'text-indigo-600 dark:text-indigo-400',
        gradient: 'from-indigo-600 to-indigo-700',
        shadow: 'shadow-indigo-100 dark:shadow-none'
    },
    orange: {
        bg: 'bg-amber-50 dark:bg-amber-900/10',
        icon: 'text-amber-600 dark:text-amber-400',
        gradient: 'from-amber-600 to-amber-700',
        shadow: 'shadow-amber-100 dark:shadow-none'
    }
};

export default function StatCard({ title, value, icon: Icon, trend, trendUp, colorScheme }: StatCardProps) {
    const s = schemes[colorScheme];

    return (
        <div className={`group p-6 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl hover:shadow-gray-200/50 dark:hover:shadow-none hover:-translate-y-1`}>
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-2xl ${s.bg} transition-colors group-hover:bg-opacity-20`}>
                    <Icon className={`w-6 h-6 ${s.icon}`} />
                </div>
                {trend && (
                    <div className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${trendUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-900/20'
                        }`}>
                        {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        <span>{trend}</span>
                    </div>
                )}
            </div>
            <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{title}</p>
                <div className="flex items-baseline space-x-1 mt-1">
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{value}</h3>
                </div>
            </div>

            <div className="mt-4 h-1.5 w-full bg-gray-50 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${s.gradient} rounded-full transition-all duration-1000 w-[70%]`} />
            </div>
        </div>
    );
}
