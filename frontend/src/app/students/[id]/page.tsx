'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import RiskBadge from '@/components/common/RiskBadge';
import RiskGauge from '@/components/common/RiskGauge';
import ContributingFactors from '@/components/common/ContributingFactors';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  GraduationCap,
  Sparkles,
  HeartHandshake,
  ArrowLeft,
  Calendar,
  Mail,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  FileText,
  Clock,
  Plus,
} from 'lucide-react';

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();

  const [student, setStudent] = useState<any>(null);
  const [interventions, setInterventions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Intervention Modal
  const [isInterventionModalOpen, setIsInterventionModalOpen] = useState(false);
  const [interventionForm, setInterventionForm] = useState({
    type: 'tutoring',
    title: 'Mathematics Tutoring & Concept Review',
    description: 'Weekly 1-on-1 tutoring sessions to cover algebra and calculus problem sets.',
    startDate: new Date().toISOString().split('T')[0],
  });

  // Re-predict Loading
  const [predicting, setPredicting] = useState(false);

  const fetchStudentData = async () => {
    try {
      const [resStudent, resInterventions] = await Promise.all([
        api.get(`/students/${id}`),
        api.get(`/interventions?studentId=${id}`),
      ]);

      if (resStudent.data.success) {
        setStudent(resStudent.data.data);
      }
      if (resInterventions.data.success) {
        setInterventions(resInterventions.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchStudentData();
  }, [id]);

  const handleCreateIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/interventions', {
        student: id,
        ...interventionForm,
        riskLevelAtCreation: student?.latestRisk?.riskLevel || 'moderate',
      });
      if (res.data.success) {
        toast.success('Intervention assigned & notification dispatched to student!');
        setIsInterventionModalOpen(false);
        fetchStudentData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create intervention');
    }
  };

  const handleRunPrediction = async () => {
    setPredicting(true);
    try {
      // Build realistic feature payload based on current student
      const features = student?.latestRisk?.features || {
        gpa: 2.7,
        internal_marks: 62.0,
        assessment_avg: 58.0,
        failed_subjects: 1,
        performance_trend: -1,
        attendance_pct: 68.5,
        consecutive_absences: 4,
        attendance_trend: -1,
        missing_assignments: 3,
        late_submissions: 2,
        incomplete_assignments: 1,
        lms_logins_per_week: 4.2,
        participation_score: 45.0,
        prior_failures: 1,
        has_backlogs: 1,
        prior_risk_flag: 1,
        past_interventions: 1,
        intervention_success_rate: 0.5,
      };

      const res = await api.post('/risk/predict', {
        studentId: id,
        features,
      });

      if (res.data.success) {
        toast.success('Live ML prediction generated and saved!');
        fetchStudentData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to trigger prediction');
    } finally {
      setPredicting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold text-slate-500">Loading student profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 p-8">
          <p>Student not found.</p>
        </div>
      </div>
    );
  }

  // Format historical chart data
  const trendData = (student.riskHistory || [])
    .slice()
    .reverse()
    .map((item: any, i: number) => ({
      date: new Date(item.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      risk: Math.round(item.riskScore),
    }));

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle={`Student Profile: ${student.name}`} />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Back link & Top actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-cyan-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Students</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRunPrediction}
                disabled={predicting}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-cyan-600" />
                <span>{predicting ? 'Evaluating ML Model...' : 'Run Live ML Predict'}</span>
              </button>

              <button
                onClick={() => setIsInterventionModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-cyan-sm transition-all flex items-center gap-2"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Assign Intervention</span>
              </button>
            </div>
          </div>

          {/* Student Banner */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-cyan-400 text-white font-black text-2xl flex items-center justify-center shadow-cyan-glow">
                {student.name.slice(0, 1)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-800 tracking-tight">
                    {student.name}
                  </h2>
                  <RiskBadge level={student.latestRisk?.riskLevel || 'low'} />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {student.studentId}
                  </span>
                  <span>•</span>
                  <span>{student.department}</span>
                  <span>•</span>
                  <span>{student.program} (Sem {student.semester})</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    {student.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-1">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Assigned Faculty Mentor
              </p>
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-cyan-600" />
                {student.assignedFaculty?.name || 'Dr. Priya Sharma'}
              </p>
            </div>
          </div>

          {/* Main Risk Analysis Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 1. Risk Gauge Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-full flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Risk Assessment
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                  Model: {student.latestRisk?.modelName || 'XGBoost'}
                </span>
              </div>

              <RiskGauge
                score={student.latestRisk?.riskScore || 20}
                size={180}
              />

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs w-full">
                <p className="font-semibold text-slate-700">
                  {student.latestRisk?.riskLabel || 'Student appears stable'}
                </p>
              </div>
            </div>

            {/* 2. SHAP Contributing Factors Breakdown */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <ContributingFactors
                factors={student.latestRisk?.contributingFactors || []}
              />
            </div>
          </div>

          {/* Risk Historical Trend & Active Interventions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Trend Chart */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Risk Probability Over Time
                  </h3>
                </div>
                <span className="text-xs text-slate-400 font-medium">Historical Evaluations</span>
              </div>

              {trendData.length > 0 ? (
                <div className="h-60 w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" domain={[0, 100]} fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderRadius: '12px',
                          border: 'none',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="risk"
                        stroke="#06b6d4"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#06b6d4' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                  No historical trend available yet.
                </div>
              )}
            </div>

            {/* Interventions Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Assigned Support & Interventions
                  </h3>
                </div>
                <button
                  onClick={() => setIsInterventionModalOpen(true)}
                  className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Assign New
                </button>
              </div>

              {interventions.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-2">
                  <HeartHandshake className="w-8 h-8 text-slate-300" />
                  <p className="text-xs font-semibold">No active interventions assigned.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-64 pr-1">
                  {interventions.map((inv) => (
                    <div
                      key={inv._id}
                      className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">{inv.title}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            inv.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'active'
                              ? 'bg-cyan-100 text-cyan-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{inv.description}</p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                        <span>Started: {new Date(inv.startDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Type: {inv.type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Assign Intervention Modal */}
      {isInterventionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-800">
                Assign Intervention to {student.name}
              </h3>
              <button
                onClick={() => setIsInterventionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIntervention} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Intervention Category
                </label>
                <select
                  value={interventionForm.type}
                  onChange={(e) =>
                    setInterventionForm({ ...interventionForm, type: e.target.value })
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="tutoring">1-on-1 Tutoring / Academic Support</option>
                  <option value="counselling">Psychological / Stress Counselling</option>
                  <option value="mentoring">Peer Mentoring</option>
                  <option value="study_plan">Personalized Study Plan</option>
                  <option value="attendance_monitoring">Attendance Monitoring Contract</option>
                  <option value="parent_meeting">Parent / Guardian Meeting</option>
                  <option value="academic_warning">Official Academic Notice</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  value={interventionForm.title}
                  onChange={(e) =>
                    setInterventionForm({ ...interventionForm, title: e.target.value })
                  }
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Action Description & Milestones
                </label>
                <textarea
                  rows={3}
                  value={interventionForm.description}
                  onChange={(e) =>
                    setInterventionForm({ ...interventionForm, description: e.target.value })
                  }
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={interventionForm.startDate}
                  onChange={(e) =>
                    setInterventionForm({ ...interventionForm, startDate: e.target.value })
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInterventionModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-bold shadow-cyan-sm"
                >
                  Save & Notify Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
