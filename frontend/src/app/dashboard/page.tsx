'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import { api } from '@/lib/api';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/common/StatCard';
import RiskBadge from '@/components/common/RiskBadge';
import NoticeBoard from '@/components/common/NoticeBoard';
import CalendarWidget from '@/components/common/CalendarWidget';
import PerformanceDonut from '@/components/common/PerformanceDonut';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  FileCheck2,
  Trophy,
  CalendarCheck,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  HeartHandshake,
  Download,
  CheckCircle2,
  Users,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, initialize } = useAuthStore();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/students?limit=5');
        if (res.data.success) {
          setStudents(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Dashboard" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Welcome Banner matching reference screenshot */}
          <div className="cyan-gradient-header rounded-3xl p-6 sm:p-8 border border-cyan-100/80 shadow-sm relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 z-10">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-800 uppercase tracking-wider">
                <span>Good Morning, 👋</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
                {user?.name || 'Dr. Priya Sharma'}!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-lg">
                Stay updated with your cohort&apos;s academic risk, intervention milestones, and early alerts.
              </p>
            </div>

            {/* Illustration Graphic Accent */}
            <div className="hidden md:flex items-center gap-3 z-10 bg-white/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/80 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-cyan-500 text-white flex items-center justify-center shadow-cyan-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Early Warning Model</p>
                <p className="text-[11px] text-cyan-700 font-semibold">XGBoost Recall: 89.2%</p>
              </div>
            </div>

            {/* Subtle background circle */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-200/40 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
          </div>

          {/* 5 Stat Cards matching the exact layout of the reference image */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <StatCard
              title="Cohort CGPA"
              value="8.45"
              subtext="Current Average"
              icon={GraduationCap}
              iconBgColor="bg-cyan-50"
              iconColor="text-cyan-600"
            />
            <StatCard
              title="Students Enrolled"
              value="30"
              subtext="This Cohort"
              icon={BookOpen}
              iconBgColor="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              title="Interventions"
              value="5"
              subtext="Active Plans"
              icon={HeartHandshake}
              iconBgColor="bg-purple-50"
              iconColor="text-purple-600"
            />
            <StatCard
              title="Urgent Alerts"
              value="3"
              subtext="Requires Review"
              icon={AlertTriangle}
              iconBgColor="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              title="Avg. Attendance"
              value="87%"
              subtext="Above 75% Target"
              icon={CalendarCheck}
              iconBgColor="bg-rose-50"
              iconColor="text-rose-600"
            />
          </div>

          {/* Middle Section: Recent Results / Risk Table + Notice Board */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2/3: Recent Student Risk Status */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                    Recent Student Risk Assessments
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Sorted by latest predictive model updates
                  </p>
                </div>
                <Link
                  href="/students"
                  className="text-xs font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-0.5"
                >
                  View All Students
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="py-4">
                  <TableSkeleton rows={4} cols={5} />
                </div>
              ) : students.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No students found. Run database seed to populate.
                </div>
              ) : (
                <div className="overflow-x-auto mt-2">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-3">Student</th>
                        <th className="py-3 px-3">ID / Dept</th>
                        <th className="py-3 px-3">Risk Level</th>
                        <th className="py-3 px-3">Risk Score</th>
                        <th className="py-3 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                      {students.map((st) => (
                        <tr
                          key={st._id}
                          className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                          onClick={() => router.push(`/students/${st._id}`)}
                        >
                          <td className="py-3 px-3 flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-cyan-50 text-cyan-700 font-bold text-[11px] flex items-center justify-center border border-cyan-200 flex-shrink-0">
                              {st.name.slice(0, 1)}
                            </div>
                            <span className="font-semibold text-slate-800 group-hover:text-cyan-600 transition-colors">
                              {st.name}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-mono text-[11px] text-slate-500 font-bold">
                              {st.studentId}
                            </span>
                            <span className="block text-[10px] text-slate-400">{st.department}</span>
                          </td>
                          <td className="py-3 px-3">
                            <RiskBadge
                              level={st.latestRisk?.riskLevel || 'low'}
                              size="sm"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-black text-slate-800">
                              {st.latestRisk?.riskScore ? `${Math.round(st.latestRisk.riskScore)}%` : '—'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Link
                              href={`/students/${st._id}`}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-slate-600 rounded-lg text-[11px] font-bold transition-colors inline-block"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Profile
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right 1/3: Notice Board */}
            <div className="lg:col-span-1">
              <NoticeBoard />
            </div>
          </div>

          {/* Bottom 3-Column Section: Calendar + Quick Access + Performance Donut */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Academic Calendar */}
            <div>
              <CalendarWidget />
            </div>

            {/* 2. Quick Access shortcuts matching reference layout */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Quick Actions</h3>
                <p className="text-xs text-slate-400 font-medium">Common workflow shortcuts</p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 my-auto py-2">
                <Link
                  href="/risk"
                  className="flex flex-col items-center justify-center p-3 bg-cyan-50/50 hover:bg-cyan-50 border border-cyan-100 rounded-2xl text-center group transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-cyan-500 text-white flex items-center justify-center mb-1.5 shadow-cyan-sm group-hover:scale-105 transition-transform">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 group-hover:text-cyan-700">
                    Predict Risk
                  </span>
                </Link>

                <Link
                  href="/interventions"
                  className="flex flex-col items-center justify-center p-3 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 rounded-2xl text-center group transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center mb-1.5 shadow-sm group-hover:scale-105 transition-transform">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 group-hover:text-emerald-700">
                    Intervene
                  </span>
                </Link>

                <Link
                  href="/students"
                  className="flex flex-col items-center justify-center p-3 bg-purple-50/50 hover:bg-purple-50 border border-purple-100 rounded-2xl text-center group transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-purple-500 text-white flex items-center justify-center mb-1.5 shadow-sm group-hover:scale-105 transition-transform">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 group-hover:text-purple-700">
                    Roster
                  </span>
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-cyan-600">Model Active: XGBoost</span>
                <Link href="/analytics" className="hover:underline font-bold">
                  View Analytics →
                </Link>
              </div>
            </div>

            {/* 3. Performance & Risk Cohort Overview */}
            <div>
              <PerformanceDonut />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
