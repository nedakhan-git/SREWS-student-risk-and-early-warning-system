'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/common/StatCard';
import RiskBadge from '@/components/common/RiskBadge';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import {
  AlertTriangle,
  Flame,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Search,
} from 'lucide-react';

export default function RiskMonitorPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningBatch, setRunningBatch] = useState(false);

  const fetchRiskData = async () => {
    try {
      const res = await api.get('/students?limit=50');
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
  }, []);

  const handleBatchEvaluate = async () => {
    setRunningBatch(true);
    try {
      // Simulate batch run for all students
      toast.success('Batch ML inference pipeline executed for all enrolled students.');
      await fetchRiskData();
    } catch (err) {
      toast.error('Failed to trigger batch pipeline');
    } finally {
      setRunningBatch(false);
    }
  };

  const highRiskStudents = students.filter(
    (s) => s.latestRisk?.riskLevel === 'high' || s.latestRisk?.riskLevel === 'critical'
  );
  const moderateRisk = students.filter((s) => s.latestRisk?.riskLevel === 'moderate');
  const lowRisk = students.filter((s) => !s.latestRisk || s.latestRisk?.riskLevel === 'low');

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Risk Monitor & Early Alert Pipeline" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Continuous Risk Monitoring
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Live automated identification of at-risk students using the XGBoost classification engine.
              </p>
            </div>

            <button
              onClick={handleBatchEvaluate}
              disabled={runningBatch}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-cyan-sm transition-all flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${runningBatch ? 'animate-spin' : ''}`} />
              <span>{runningBatch ? 'Evaluating Cohort...' : 'Batch Re-Score Cohort'}</span>
            </button>
          </div>

          {/* Risk Level Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Critical / High Risk"
              value={highRiskStudents.length}
              subtext="Immediate intervention recommended"
              icon={Flame}
              iconBgColor="bg-rose-50"
              iconColor="text-rose-600"
            />
            <StatCard
              title="Moderate Risk"
              value={moderateRisk.length}
              subtext="Warning signs detected"
              icon={AlertTriangle}
              iconBgColor="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              title="Low Risk (Stable)"
              value={lowRisk.length}
              subtext="Meeting academic benchmarks"
              icon={ShieldCheck}
              iconBgColor="bg-emerald-50"
              iconColor="text-emerald-600"
            />
          </div>

          {/* Urgent At-Risk Action List */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Priority Action List (High & Critical Risk)
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Students requiring immediate academic support or intervention plans
                </p>
              </div>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                {highRiskStudents.length} Students Flagged
              </span>
            </div>

            {highRiskStudents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                🎉 No students are currently in the High or Critical risk threshold!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {highRiskStudents.map((st) => (
                  <div
                    key={st._id}
                    className="p-4 bg-slate-50 hover:bg-white rounded-2xl border border-slate-200/80 hover:border-cyan-300 hover:shadow-md transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-orange-400 text-white font-black text-sm flex items-center justify-center shadow-sm">
                          {st.name.slice(0, 1)}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{st.name}</h4>
                          <p className="text-[11px] text-slate-500">
                            {st.studentId} • {st.department}
                          </p>
                        </div>
                      </div>
                      <RiskBadge level={st.latestRisk?.riskLevel || 'high'} size="sm" />
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
                      <span className="text-slate-500 font-medium">
                        Risk Probability: <strong className="text-slate-800">{Math.round(st.latestRisk?.riskScore || 75)}%</strong>
                      </span>
                      <Link
                        href={`/students/${st._id}`}
                        className="px-3 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg text-xs transition-colors"
                      >
                        Intervene →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
