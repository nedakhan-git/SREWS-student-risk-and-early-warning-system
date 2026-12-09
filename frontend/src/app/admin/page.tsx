'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/common/StatCard';
import { api } from '@/lib/api';
import {
  ShieldCheck,
  Server,
  FileText,
  Clock,
  Activity,
  CheckCircle,
} from 'lucide-react';

export default function AdminPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/audit-logs?limit=25');
        if (res.data.success) {
          setLogs(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Administrator Portal & Audit Trail" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-600" />
                System Administration & Governance
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Review immutable audit logs, model deployment metadata, and security events.
              </p>
            </div>
          </div>

          {/* System Health Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="FastAPI ML Service"
              value="Online (Port 8000)"
              subtext="XGBoost Classifier v1.0"
              icon={Server}
              iconColor="text-emerald-600"
              iconBgColor="bg-emerald-50"
            />
            <StatCard
              title="Express REST API"
              value="Port 5000"
              subtext="JWT + RBAC Middleware Active"
              icon={Activity}
              iconColor="text-cyan-600"
              iconBgColor="bg-cyan-50"
            />
            <StatCard
              title="MongoDB Database"
              value="Connected"
              subtext="11 Collections Indexed"
              icon={CheckCircle}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-50"
            />
          </div>

          {/* Audit Logs Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-600" />
                  System Audit Logs
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Recorded sensitive actions, risk evaluations, and role permissions
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                {logs.length} Recent Logs
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading audit trail...</div>
            ) : logs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No audit logs recorded.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-3">Timestamp</th>
                      <th className="py-3 px-3">User</th>
                      <th className="py-3 px-3">Role</th>
                      <th className="py-3 px-3">Action</th>
                      <th className="py-3 px-3">Resource</th>
                      <th className="py-3 px-3">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {logs.map((log) => (
                      <tr key={log._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          {log.userEmail}
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 uppercase">
                            {log.userRole}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-cyan-700">
                          {log.action}
                        </td>
                        <td className="py-3 px-3 text-slate-600">{log.resource}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                          {log.ip || '127.0.0.1'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
