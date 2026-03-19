import React from 'react';

interface HeatmapData {
    date: string;
    amount: number;
}

interface SpendingHeatmapProps {
    data: HeatmapData[];
}

const SpendingHeatmap: React.FC<SpendingHeatmapProps> = ({ data }) => {
    // Generate last 30 days
    const days = Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        return d.toISOString().split('T')[0];
    });

    const getIntensity = (amount: number) => {
        if (amount === 0) return 'bg-gray-100 dark:bg-gray-800';
        if (amount < 50) return 'bg-indigo-100 dark:bg-indigo-900/30';
        if (amount < 200) return 'bg-indigo-300 dark:bg-indigo-700/50';
        if (amount < 500) return 'bg-indigo-500 dark:bg-indigo-500';
        return 'bg-indigo-700 dark:bg-indigo-300';
    };

    const dataMap = new Map(data.map(d => [d.date, d.amount]));

    return (
        <div className="premium-card p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Signal Density</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">Daily expenditure intensity (30D)</p>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {days.map(day => {
                    const amount = dataMap.get(day) || 0;
                    return (
                        <div
                            key={day}
                            className={`w-10 h-10 rounded-xl transition-all hover:scale-110 cursor-help flex items-center justify-center group relative ${getIntensity(amount)}`}
                        >
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-[10px] font-black rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                                {new Date(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${amount.toFixed(0)}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center gap-4 mt-8">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Low</span>
                <div className="flex gap-1">
                    <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
                    <div className="w-3 h-3 rounded-sm bg-indigo-100" />
                    <div className="w-3 h-3 rounded-sm bg-indigo-300" />
                    <div className="w-3 h-3 rounded-sm bg-indigo-500" />
                    <div className="w-3 h-3 rounded-sm bg-indigo-700" />
                </div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">High</span>
            </div>
        </div>
    );
};

export default SpendingHeatmap;
