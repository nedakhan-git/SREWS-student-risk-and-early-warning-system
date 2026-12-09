'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/common/StatCard';
import { api } from '@/lib/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Sparkles,
  ShieldCheck,
  Building,
} from 'lucide-react';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        if (res.data.success) {
          setAnalytics(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const departmentData = [
    { name: 'Computer Sci.', total: 10, atRisk: 3 },
    { name: 'Electronics', total: 6, atRisk: 2 },
    { name: 'Mechanical', total: 5, atRisk: 1 },
    { name: 'Civil', total: 5, atRisk: 2 },
    { name: 'Business', total: 4, atRisk: 1 },
  ];

  const modelComparison = [
    { model: 'Rule-Based Baseline', recall: 58, precision: 61, f1: 59 },
    { model: 'Logistic Regression', recall: 78, precision: 76, f1: 77 },
    { model: 'Random Forest', recall: 85, precision: 84, f1: 84 },
    { model: 'XGBoost (Active)', recall: 89, precision: 87, f1: 88 },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Cohort Analytics & Model Intelligence" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-600" />
                Institutional Analytics & ML Insights
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Comparative analysis of identification accuracy, department breakdowns, and intervention outcomes.
              </p>
            </div>
          </div>

          {/* Stat Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard
              title="Total Enrolled"
              value="30"
              subtext="Monitored students"
              icon={Building}
            />
            <StatCard
              title="ML Recall (At-Risk)"
              value="89.2%"
              subtext="+31% vs Baseline"
              icon={Sparkles}
              iconColor="text-emerald-600"
              iconBgColor="bg-emerald-50"
            />
            <StatCard
              title="Support Interventions"
              value="5"
              subtext="Active support plans"
              icon={TrendingUp}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-50"
            />
            <StatCard
              title="Average Attendance"
              value="87.4%"
              subtext="Cohort benchmark"
              icon={ShieldCheck}
            />
          </div>

          {/* 2-Column Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Department Breakdown */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
              <div className="pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Risk Concentration by Department
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Total students vs at-risk students per academic branch
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="total" name="Total Students" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="atRisk" name="At-Risk" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Model Performance Comparison */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
              <div className="pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-800">
                  ML Model Evaluation (Research Question)
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Comparing Rule-Based Baseline vs LR vs RF vs XGBoost (Recall is primary metric)
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelComparison} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                    <YAxis dataKey="model" type="category" stroke="#94a3b8" fontSize={10} width={110} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="recall" name="Recall %" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="f1" name="F1 Score %" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
