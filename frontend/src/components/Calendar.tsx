'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
    onDateSelect?: (date: Date) => void;
    activeDates?: string[]; // ISO strings
}

export default function Calendar({ onDateSelect, activeDates = [] }: CalendarProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const startDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const days = [];
    const totalDays = daysInMonth(year, month);
    const startDay = startDayOfMonth(year, month);

    // Empty slots for previous month
    for (let i = 0; i < startDay; i++) {
        days.push(<div key={`empty-${i}`} className="h-10 w-10" />);
    }

    for (let d = 1; d <= totalDays; d++) {
        const date = new Date(year, month, d);
        const dateStr = date.toISOString().split('T')[0];
        const isActive = activeDates.some(ad => ad.startsWith(dateStr));
        const isSelected = selectedDate?.toISOString().split('T')[0] === dateStr;
        const isToday = new Date().toISOString().split('T')[0] === dateStr;

        days.push(
            <button
                key={d}
                onClick={() => {
                    setSelectedDate(date);
                    onDateSelect?.(date);
                }}
                className={`relative h-10 w-10 flex items-center justify-center rounded-xl text-xs font-bold transition-all hover:scale-110 active:scale-90
                    ${isSelected ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' :
                        isToday ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                            'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}
                `}
            >
                {d}
                {isActive && !isSelected && (
                    <span className="absolute bottom-1.5 w-1 h-1 bg-indigo-400 rounded-full" />
                )}
            </button>
        );
    }

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
        <div className="bg-white dark:bg-gray-950 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest">{monthNames[month]}</h4>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-0.5">{year}</p>
                </div>
                <div className="flex space-x-1">
                    <button onClick={prevMonth} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors">
                        <ChevronLeft className="w-4 h-4 text-gray-400" />
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors">
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="h-8 w-10 flex items-center justify-center text-[10px] font-black text-gray-300 dark:text-gray-600 uppercase">
                        {day}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {days}
            </div>
        </div>
    );
}
