'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import EmptyState from '@/components/common/EmptyState';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import {
  HeartHandshake,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  Filter,
} from 'lucide-react';

export default function InterventionsPage() {
  const [interventions, setInterventions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchInterventions = async () => {
    try {
      const url = statusFilter
        ? `/interventions?status=${statusFilter}`
        : '/interventions';
      const res = await api.get(url);
      if (res.data.success) {
        setInterventions(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterventions();
  }, [statusFilter]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await api.patch(`/interventions/${id}`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Intervention marked as ${newStatus}`);
        fetchInterventions();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Intervention Management" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-cyan-600" />
                Interventions & Student Support Plans
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Track assigned support workflows, review progress, and record post-intervention outcomes.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700 font-medium shadow-sm"
              >
                <option value="">All Statuses</option>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Interventions List */}
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Loading support plans...
            </div>
          ) : interventions.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title="No interventions found"
              description="No support plans match the selected criteria."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {interventions.map((inv) => (
                <div
                  key={inv._id}
                  className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-100">
                        {inv.type}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          inv.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : inv.status === 'active'
                            ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-800 leading-snug">
                      {inv.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3">
                      {inv.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="text-xs text-slate-500 space-y-0.5">
                      <p className="font-semibold text-slate-700">
                        Student: {inv.student?.name || 'Student'} ({inv.student?.studentId})
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Assigned: {new Date(inv.startDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {inv.status !== 'completed' ? (
                        <button
                          onClick={() => handleUpdateStatus(inv._id, 'completed')}
                          className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors"
                        >
                          Mark Completed
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}

                      {inv.student?._id && (
                        <Link
                          href={`/students/${inv.student._id}`}
                          className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-0.5"
                        >
                          Student Profile
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
