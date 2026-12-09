import React from 'react';
import { RiskLevel } from '@/lib/types';
import { ShieldCheck, AlertCircle, AlertTriangle, Flame } from 'lucide-react';

interface RiskBadgeProps {
  level?: RiskLevel | string;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function RiskBadge({
  level = 'low',
  score,
  size = 'md',
  showIcon = true,
}: RiskBadgeProps) {
  const normLevel = (level || 'low').toLowerCase();

  const configs: Record<
    string,
    { label: string; bg: string; text: string; border: string; icon: React.ElementType }
  > = {
    low: {
      label: 'Low Risk',
      bg: 'bg-emerald-50 text-emerald-700',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      icon: ShieldCheck,
    },
    moderate: {
      label: 'Moderate Risk',
      bg: 'bg-amber-50 text-amber-700',
      text: 'text-amber-700',
      border: 'border-amber-200',
      icon: AlertCircle,
    },
    high: {
      label: 'High Risk',
      bg: 'bg-orange-50 text-orange-700',
      text: 'text-orange-700',
      border: 'border-orange-200',
      icon: AlertTriangle,
    },
    critical: {
      label: 'Critical Risk',
      bg: 'bg-rose-50 text-rose-700',
      text: 'text-rose-700',
      border: 'border-rose-200',
      icon: Flame,
    },
  };

  const current = configs[normLevel] || configs.low;
  const Icon = current.icon;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold border ${current.bg} ${current.border} ${sizeClasses[size]} select-none shadow-sm`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 flex-shrink-0" />}
      <span>{current.label}</span>
      {score !== undefined && (
        <span className="opacity-75 font-mono text-[10px]">({Math.round(score)}%)</span>
      )}
    </span>
  );
}
