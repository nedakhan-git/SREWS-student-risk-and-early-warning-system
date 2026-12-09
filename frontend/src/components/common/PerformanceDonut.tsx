'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Award } from 'lucide-react';

export default function PerformanceDonut() {
  const data = [
    { name: 'Excellent (Low Risk)', value: 60, color: '#06b6d4' },
    { name: 'Good (Moderate Risk)', value: 20, color: '#10b981' },
    { name: 'Average (High Risk)', value: 12, color: '#f59e0b' },
    { name: 'Critical (Action Req.)', value: 8, color: '#ef4444' },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600">
            <Award className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Performance & Risk Cohort</h3>
        </div>
        <span className="text-xs font-semibold text-cyan-600 cursor-pointer hover:underline">
          View Details
        </span>
      </div>

      <div className="flex items-center justify-between mt-3 gap-2">
        {/* Donut Chart */}
        <div className="w-28 h-28 relative flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={28}
                outerRadius={44}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-sm font-black text-slate-800">84%</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase">Average</span>
          </div>
        </div>

        {/* Legend with percentages */}
        <div className="flex-1 space-y-1.5 text-xs">
          {data.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600 truncate font-medium">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.name.split(' ')[0]}</span>
              </span>
              <span className="font-bold text-slate-800">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
