'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface RiskGaugeProps {
  score: number; // 0 - 100
  size?: number;
  showDetails?: boolean;
}

export default function RiskGauge({ score, size = 160, showDetails = true }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  // Determine color based on score
  const getColor = (s: number) => {
    if (s < 30) return '#10b981'; // emerald
    if (s < 60) return '#f59e0b'; // amber
    if (s < 80) return '#f97316'; // orange
    return '#ef4444';             // rose
  };

  const getLabel = (s: number) => {
    if (s < 30) return 'Low Risk';
    if (s < 60) return 'Moderate';
    if (s < 80) return 'High Risk';
    return 'Critical';
  };

  const fillColor = getColor(clamped);

  const data = [
    { name: 'Risk', value: clamped },
    { name: 'Safe', value: 100 - clamped },
  ];

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div style={{ width: size, height: size }} className="relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={size * 0.36}
              outerRadius={size * 0.46}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={fillColor} />
              <Cell fill="#f1f5f9" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            {clamped}%
          </span>
          <span
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: fillColor }}
          >
            {getLabel(clamped)}
          </span>
        </div>
      </div>

      {showDetails && (
        <p className="text-xs text-slate-400 font-medium mt-1">Probability of Academic At-Risk</p>
      )}
    </div>
  );
}
