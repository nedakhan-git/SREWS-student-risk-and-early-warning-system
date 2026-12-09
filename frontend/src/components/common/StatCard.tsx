import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
  badge?: string;
}

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  iconBgColor = 'bg-cyan-50',
  iconColor = 'text-cyan-600',
  badge,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 flex items-start justify-between relative overflow-hidden group">
      <div className="space-y-1 z-10">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight group-hover:text-cyan-600 transition-colors">
            {value}
          </h3>
          {badge && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
              {badge}
            </span>
          )}
        </div>
        {subtext && <p className="text-xs text-slate-400 font-medium">{subtext}</p>}
      </div>

      <div className={`w-11 h-11 rounded-xl ${iconBgColor} ${iconColor} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 shadow-sm`}>
        <Icon className="w-5 h-5" />
      </div>

      {/* Subtle bottom border accent */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}
