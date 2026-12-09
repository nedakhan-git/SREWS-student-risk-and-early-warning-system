'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  HeartHandshake,
  Bell,
  BarChart3,
  ShieldCheck,
  GraduationCap,
  LogOut,
  BookOpen,
  Calendar,
  FileCheck,
  TrendingUp,
  UserRoundCog,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, actualRole, logout, switchRole } = useAuthStore();

  const isStudentPortal = pathname === '/my-dashboard';
  const role = user?.role || (isStudentPortal ? 'student' : 'faculty');
  const displayName = user?.name || 'Account';

  // Role-gated navigation links
  const navItems = [
    {
      label: 'Dashboard',
      href: role === 'student' ? '/my-dashboard' : '/dashboard',
      icon: LayoutDashboard,
      roles: ['student', 'faculty', 'admin'],
    },
    {
      label: 'Students List',
      href: '/students',
      icon: Users,
      roles: ['faculty', 'admin'],
    },
    {
      label: 'Risk Monitor',
      href: '/risk',
      icon: AlertTriangle,
      roles: ['faculty', 'admin'],
    },
    {
      label: 'Interventions',
      href: '/interventions',
      icon: HeartHandshake,
      roles: ['faculty', 'admin', 'student'],
    },
    {
      label: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
      roles: ['faculty', 'admin'],
    },
    {
      label: 'Notifications',
      href: '/notifications',
      icon: Bell,
      roles: ['student', 'faculty', 'admin'],
    },
    {
      label: 'Admin Panel',
      href: '/admin',
      icon: ShieldCheck,
      roles: ['admin'],
    },
  ];

  const allowedNav = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 h-screen sticky top-0 border-r border-slate-800 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-cyan-400 flex items-center justify-center text-white shadow-cyan-glow">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-white text-lg tracking-tight flex items-center gap-1.5">
            SREWS
            <span className="text-[10px] uppercase font-extrabold bg-cyan-500/20 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/30">
              ML v1.0
            </span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">Student Risk & Early Warning</p>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Main Menu
        </div>
        {allowedNav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-cyan-500 text-white shadow-cyan-sm font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-cyan-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Quick Links
        </div>
        <div className="px-3.5 py-2 text-xs text-slate-400 space-y-2">
          <div className="flex items-center justify-between text-slate-400 hover:text-slate-300 cursor-pointer">
            <span className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" /> Academic Calendar
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400 hover:text-slate-300 cursor-pointer">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-slate-400" /> Model Accuracy: 91%
            </span>
          </div>
        </div>
      </div>

      {/* User Footer & Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
        {actualRole === 'admin' && (
          <div className="mb-4 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
            <label className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <UserRoundCog className="h-3.5 w-3.5 text-cyan-400" />
              View portal as
            </label>
            <select
              value={user?.role || 'admin'}
              onChange={(event) => {
                const role = event.target.value as 'admin' | 'faculty' | 'student';
                switchRole(role);
                window.location.href = role === 'student' ? '/my-dashboard' : '/dashboard';
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              aria-label="View portal as"
            >
              <option value="admin">Administrator</option>
              <option value="faculty">Faculty</option>
              <option value="student">Student</option>
            </select>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xs uppercase">
              {displayName.slice(0, 2)}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
              <p className="text-[10px] text-cyan-400 uppercase tracking-wider font-medium">{role}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
