'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import EmptyState from '@/components/common/EmptyState';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  Flame,
  Info,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('');

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?limit=50');
      if (res.data.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch {
      toast.error('Failed to mark notifications read');
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = filterSeverity
    ? notifications.filter((n) => n.severity === filterSeverity)
    : notifications;

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high_risk':
        return <Flame className="w-4 h-4 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'reminder':
        return <Clock className="w-4 h-4 text-purple-500" />;
      default:
        return <Info className="w-4 h-4 text-cyan-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      high_risk: { label: 'High Risk', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
      warning: { label: 'Warning', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
      success: { label: 'Success', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      reminder: { label: 'Reminder', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
      info: { label: 'Info', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    };
    const s = map[severity] || map.info;
    return (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${s.cls}`}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pageTitle="Notification Center" />

        <main className="flex-1 p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyan-600" />
                Notification & Alert Feed
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Automated risk triggers, attendance alerts, and support plan updates.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkAllRead}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
              >
                <CheckCheck className="w-4 h-4 text-cyan-600" />
                <span>Mark All Read</span>
              </button>
            </div>
          </div>

          {/* Severity Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['', 'high_risk', 'warning', 'reminder', 'success', 'info'].map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all capitalize whitespace-nowrap ${
                  filterSeverity === sev
                    ? 'bg-cyan-500 text-white shadow-cyan-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {sev === '' ? 'All Notifications' : sev.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading alerts...</div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="You're all caught up! No active alerts matching this filter."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <div
                  key={item._id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    item.isRead
                      ? 'bg-white/80 border-slate-200/60 opacity-80'
                      : 'bg-white border-cyan-200 shadow-sm shadow-cyan-500/5'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex-shrink-0 mt-0.5">
                      {getSeverityIcon(item.severity)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800">{item.title}</h4>
                        {getSeverityBadge(item.severity)}
                        {!item.isRead && (
                          <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                        {item.message}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {item.actionUrl && (
                      <Link
                        href={item.actionUrl}
                        onClick={() => handleMarkRead(item._id)}
                        className="px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-xl text-xs flex items-center gap-1 transition-colors"
                      >
                        <span>{item.actionLabel || 'View'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}

                    {!item.isRead && (
                      <button
                        onClick={() => handleMarkRead(item._id)}
                        className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg text-xs"
                        title="Mark as read"
                      >
                        ✓
                      </button>
                    )}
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
