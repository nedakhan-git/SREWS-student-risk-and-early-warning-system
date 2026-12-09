'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/common/StatCard';
import RiskBadge from '@/components/common/RiskBadge';
import RiskGauge from '@/components/common/RiskGauge';
import ContributingFactors from '@/components/common/ContributingFactors';
import NoticeBoard from '@/components/common/NoticeBoard';
import { useAuthStore } from '@/lib/authStore';
import { api } from '@/lib/api';
import { GraduationCap, HeartHandshake, CalendarCheck, BookOpen, Award, CheckCircle2 } from 'lucide-react';

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
  const [student, setStudent] = useState<any>(null);
  const [interventions, setInterventions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentSelf = async () => {
      setLoading(true);
      try {
        // This endpoint is already scoped by the backend to the authenticated student.
        const selfResponse = await api.get('/students?limit=1');
        const self = selfResponse.data.success ? selfResponse.data.data[0] : null;
        if (!self) {
          setStudent(null);
          setInterventions([]);
          return;
        }

        const [profileResponse, interventionResponse] = await Promise.all([
          api.get(`/students/${self._id}`),
          api.get('/interventions'),
        ]);
        setStudent(profileResponse.data.success ? profileResponse.data.data : null);
        setInterventions(interventionResponse.data.success ? interventionResponse.data.data : []);
      } catch (error) {
        console.error('Failed to load student dashboard', error);
        setStudent(null);
        setInterventions([]);
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) fetchStudentSelf();
  }, [user?._id]);

  const riskLevel = student?.latestRisk?.riskLevel || 'low';
  const riskScore = student?.latestRisk?.riskScore || 18;
  const features = student?.latestRisk?.features;
  const attendance = features?.attendance_pct;
  const gpa = features?.gpa;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Student Academic Portal" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          <div className="cyan-gradient-header rounded-3xl p-6 sm:p-8 border border-cyan-100/80 shadow-sm relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 z-10">
              <span className="text-xs font-bold text-cyan-800 uppercase tracking-wider">Student Portal 👋</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">Welcome, {user?.name || 'Student'}!</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-lg">Here is your current academic performance overview, support resources, and mentor notes.</p>
            </div>

            <div className="bg-white/70 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/80 shadow-sm z-10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500 text-white flex items-center justify-center shadow-cyan-sm"><Award className="w-5 h-5" /></div>
              <div>
                <p className="text-xs font-bold text-slate-800">Academic Standing</p>
                <p className="text-[11px] text-cyan-700 font-bold">Good Progress (Semester {student?.semester ?? '—'})</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard title="Attendance" value={attendance == null ? '—' : `${attendance}%`} subtext={attendance == null ? 'No attendance data' : attendance >= 75 ? 'Above minimum 75%' : 'Below minimum 75%'} icon={CalendarCheck} iconColor="text-emerald-600" iconBgColor="bg-emerald-50" />
            <StatCard title="Current CGPA" value={gpa == null ? '—' : Number(gpa).toFixed(2)} subtext="Current academic score" icon={GraduationCap} />
            <StatCard title="Enrolled Courses" value="6" subtext="Spring 2024" icon={BookOpen} iconColor="text-purple-600" iconBgColor="bg-purple-50" />
            <StatCard title="Support Plans" value={interventions.length} subtext="Active guidance" icon={HeartHandshake} iconColor="text-cyan-600" iconBgColor="bg-cyan-50" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-full flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Academic Progress</h3>
                <RiskBadge level={riskLevel} size="sm" />
              </div>
              <RiskGauge score={riskScore} size={170} showDetails={false} />
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs w-full space-y-1">
                <p className="font-bold text-slate-800">{riskLevel === 'low' ? 'You are on track!' : riskLevel === 'moderate' ? 'A few areas need attention' : 'Faculty support recommended'}</p>
                <p className="text-[11px] text-slate-500">{riskLevel === 'low' ? 'Keep up your regular class attendance and assignment submissions.' : 'Check your assigned support plan and consult your mentor.'}</p>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <ContributingFactors factors={student?.latestRisk?.contributingFactors || []} isStudentView={true} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600"><HeartHandshake className="w-4 h-4" /></div>
                  <h3 className="text-sm font-bold text-slate-800">Your Assigned Support & Tutoring Plans</h3>
                </div>
                <span className="text-xs text-slate-400 font-medium">Faculty Guided</span>
              </div>

              {loading ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading your support plans…</div>
              ) : interventions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="font-bold text-slate-700">No active support plans needed!</p>
                  <p>You are performing well across all registered coursework.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {interventions.map((inv) => (
                    <div key={inv._id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-800">{inv.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 uppercase">{inv.status}</span>
                      </div>
                      <p className="text-xs text-slate-600">{inv.description}</p>
                      <p className="text-[11px] text-slate-400 pt-1">Assigned on: {new Date(inv.startDate).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-1"><NoticeBoard /></div>
          </div>
        </main>
      </div>
    </div>
  );
}
