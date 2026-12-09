import React from 'react';
import { ContributingFactor } from '@/lib/types';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';

interface ContributingFactorsProps {
  factors: ContributingFactor[];
  isStudentView?: boolean;
}

export default function ContributingFactors({
  factors = [],
  isStudentView = false,
}: ContributingFactorsProps) {
  if (!factors || factors.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
        No factor explanations available for this assessment.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-cyan-600" />
          {isStudentView ? 'Key Areas to Focus On' : 'Top Contributing Factors (SHAP)'}
        </h4>
        <span className="text-[11px] text-slate-400">Impact Ranking</span>
      </div>

      <div className="space-y-2">
        {factors.map((factor, idx) => {
          const isRisk = factor.direction === 'increases_risk';
          const absVal = Math.abs(factor.shap_value || 0.1);
          const percentWidth = Math.min(100, Math.max(15, absVal * 400));

          return (
            <div
              key={idx}
              className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {isRisk ? (
                    <div className="p-1 rounded bg-rose-50 text-rose-600">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="p-1 rounded bg-emerald-50 text-emerald-600">
                      <TrendingDown className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="font-semibold text-slate-800">{factor.label}</span>
                </div>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isRisk ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isRisk ? '+ Risk' : 'Protective'}
                </span>
              </div>

              {/* Progress bar representing impact magnitude */}
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isRisk ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${percentWidth}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-500 font-medium">
                {isStudentView
                  ? isRisk
                    ? `Needs attention: ${factor.explanation}`
                    : `Strength: ${factor.explanation}`
                  : `Observation: ${factor.explanation} (impact: ${factor.magnitude})`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
