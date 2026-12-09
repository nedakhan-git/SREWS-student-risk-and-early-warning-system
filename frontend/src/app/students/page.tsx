'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import RiskBadge from '@/components/common/RiskBadge';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import EmptyState from '@/components/common/EmptyState';
import { api } from '@/lib/api';
import {
  Search,
  Filter,
  Users,
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, limit: 10 });

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department) params.append('department', department);
      if (riskLevel) params.append('riskLevel', riskLevel);
      params.append('page', page.toString());
      params.append('limit', '10');

      const res = await api.get(`/students?${params.toString()}`);
      if (res.data.success) {
        setStudents(res.data.data);
        setPagination({
          total: res.data.pagination.total,
          limit: res.data.pagination.limit,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, department, riskLevel]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit) || 1;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Students Roster" />

        <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header & Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-600" />
                Student Roster & Risk Tracking
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Monitor student performance, filter by risk level, and review individual profiles.
              </p>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search name, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 w-48 text-slate-700 font-medium shadow-sm"
                />
              </form>

              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700 font-medium shadow-sm"
              >
                <option value="">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Business">Business</option>
              </select>

              <select
                value={riskLevel}
                onChange={(e) => {
                  setRiskLevel(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-700 font-medium shadow-sm"
              >
                <option value="">All Risk Levels</option>
                <option value="low">Low Risk</option>
                <option value="moderate">Moderate Risk</option>
                <option value="high">High Risk</option>
                <option value="critical">Critical Risk</option>
              </select>
            </div>
          </div>

          {/* Main Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            {loading ? (
              <div className="p-6">
                <TableSkeleton rows={8} cols={6} />
              </div>
            ) : students.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No students found"
                  description="Try adjusting your search filters or clear the department filter."
                  actionLabel="Clear Filters"
                  onAction={() => {
                    setSearch('');
                    setDepartment('');
                    setRiskLevel('');
                    setPage(1);
                    fetchStudents();
                  }}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Student</th>
                      <th className="py-3.5 px-4">Student ID</th>
                      <th className="py-3.5 px-4">Department / Program</th>
                      <th className="py-3.5 px-4">Semester</th>
                      <th className="py-3.5 px-4">Risk Status</th>
                      <th className="py-3.5 px-4">Risk Score</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {students.map((st) => (
                      <tr
                        key={st._id}
                        onClick={() => router.push(`/students/${st._id}`)}
                        className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      >
                        <td className="py-3.5 px-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-cyan-400 text-white font-bold text-xs flex items-center justify-center shadow-cyan-sm flex-shrink-0">
                            {st.name.slice(0, 1)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 group-hover:text-cyan-600 transition-colors block">
                              {st.name}
                            </span>
                            <span className="text-[11px] text-slate-400">{st.email}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-600">
                          {st.studentId}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-700">{st.department}</span>
                          <span className="block text-[10px] text-slate-400">{st.program}</span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-600">
                          Sem {st.semester}
                        </td>
                        <td className="py-3.5 px-4">
                          <RiskBadge
                            level={st.latestRisk?.riskLevel || 'low'}
                            size="sm"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-black text-slate-800">
                          {st.latestRisk?.riskScore
                            ? `${Math.round(st.latestRisk.riskScore)}%`
                            : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Link
                            href={`/students/${st._id}`}
                            className="px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-xl text-xs font-bold transition-all shadow-sm inline-block"
                            onClick={(e) => e.stopPropagation()}
                          >
                            View Profile →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing {students.length} of {pagination.total} students
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-700">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
