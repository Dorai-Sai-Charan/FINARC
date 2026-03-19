import React from 'react';
import { ShieldCheck, Zap } from 'lucide-react';

interface HealthScoreProps {
    score: number;
    breakdown: {
        savings_rate: number;
        budget_adherence: number;
        goal_progress: number;
        expense_ratio: number;
    };
}

const HealthScoreWidget: React.FC<HealthScoreProps> = ({ score, breakdown }) => {
    const getScoreColor = (s: number) => {
        if (s >= 80) return 'text-emerald-500';
        if (s >= 60) return 'text-indigo-500';
        if (s >= 40) return 'text-orange-500';
        return 'text-rose-500';
    };

    return (
        <div className="premium-card p-8 flex flex-col h-full bg-gradient-to-br from-gray-900 to-indigo-950 text-white overflow-hidden relative">
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-black uppercase tracking-widest text-indigo-300">Health Index</h3>
                    <ShieldCheck className="w-6 h-6 text-indigo-400" />
                </div>

                <div className="flex flex-col items-center">
                    <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                fill="transparent"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="12"
                                className="transition-all duration-1000"
                            />
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                fill="transparent"
                                stroke="currentColor"
                                strokeWidth="12"
                                strokeDasharray={440}
                                strokeDashoffset={440 - (440 * score) / 100}
                                strokeLinecap="round"
                                className={`transition-all duration-[2000ms] ease-out ${getScoreColor(score)}`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-black">{score}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status: {score >= 70 ? 'Optimal' : 'Compromised'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full mt-10">
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Savings</p>
                            <p className="text-sm font-bold">{breakdown.savings_rate}/30</p>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-indigo-500" style={{ width: `${(breakdown.savings_rate / 30) * 100}%` }} />
                            </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Budget</p>
                            <p className="text-sm font-bold">{breakdown.budget_adherence}/25</p>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-emerald-500" style={{ width: `${(breakdown.budget_adherence / 25) * 100}%` }} />
                            </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Goals</p>
                            <p className="text-sm font-bold">{breakdown.goal_progress}/25</p>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-orange-500" style={{ width: `${(breakdown.goal_progress / 25) * 100}%` }} />
                            </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Efficiency</p>
                            <p className="text-sm font-bold">{breakdown.expense_ratio}/20</p>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-rose-500" style={{ width: `${(breakdown.expense_ratio / 20) * 100}%` }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Background elements */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Zap className="w-32 h-32" />
            </div>
        </div>
    );
};

export default HealthScoreWidget;
