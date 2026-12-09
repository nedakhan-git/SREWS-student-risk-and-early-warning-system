'use client';

import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarWidget() {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [currentMonth] = useState('May 2024');

  // Month days for demonstration layout
  const days = [
    { day: 29, isCurrent: false },
    { day: 30, isCurrent: false },
    { day: 1, isCurrent: true },
    { day: 2, isCurrent: true },
    { day: 3, isCurrent: true },
    { day: 4, isCurrent: true },
    { day: 5, isCurrent: true },
    { day: 6, isCurrent: true },
    { day: 7, isCurrent: true },
    { day: 8, isCurrent: true },
    { day: 9, isCurrent: true },
    { day: 10, isCurrent: true },
    { day: 11, isCurrent: true },
    { day: 12, isCurrent: true },
    { day: 13, isCurrent: true },
    { day: 14, isCurrent: true },
    { day: 15, isCurrent: true },
    { day: 16, isCurrent: true },
    { day: 17, isCurrent: true },
    { day: 18, isCurrent: true },
    { day: 19, isCurrent: true },
    { day: 20, isCurrent: true, isSelected: true },
    { day: 21, isCurrent: true, hasEvent: true },
    { day: 22, isCurrent: true },
    { day: 23, isCurrent: true },
    { day: 24, isCurrent: true, hasEvent: true },
    { day: 25, isCurrent: true },
    { day: 26, isCurrent: true },
    { day: 27, isCurrent: true },
    { day: 28, isCurrent: true },
    { day: 29, isCurrent: true },
    { day: 30, isCurrent: true },
    { day: 31, isCurrent: true },
    { day: 1, isCurrent: false },
    { day: 2, isCurrent: false },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Academic Calendar</h3>
        </div>
        <div className="flex items-center gap-1 text-slate-500">
          <span className="text-xs font-bold text-slate-700">{currentMonth}</span>
          <div className="flex items-center ml-1">
            <button className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mt-3 text-[11px] font-semibold text-slate-400">
        {daysOfWeek.map((d, i) => (
          <div key={i} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mt-1">
        {days.map((item, i) => (
          <div
            key={i}
            className={`h-7 w-7 mx-auto flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer transition-colors relative ${
              !item.isCurrent
                ? 'text-slate-300'
                : item.isSelected
                ? 'bg-cyan-500 text-white shadow-cyan-sm font-bold'
                : item.hasEvent
                ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item.day}
            {item.hasEvent && !item.isSelected && (
              <span className="absolute bottom-0.5 w-1 h-1 bg-cyan-500 rounded-full" />
            )}
          </div>
        ))}
      </div>

      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-500" /> Selected Date
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" /> Intervention Due
        </span>
      </div>
    </div>
  );
}
