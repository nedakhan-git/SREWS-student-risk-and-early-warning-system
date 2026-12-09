'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { api } from '@/lib/api';
import { Search, Bell, Sparkles, Mail, LogOut, ChevronDown } from 'lucide-react';

export default function Navbar({ pageTitle = 'Dashboard' }: { pageTitle?: string }) {
  const { user, logout } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications?limit=1');
        if (res.data.success) {
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch {
        // Ignored
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 20000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const closeProfileMenu = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsProfileOpen(false);
    };

    document.addEventListener('mousedown', closeProfileMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeProfileMenu);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const displayName = user?.name || 'Account';
  const displayEmail = user?.email;
  const displayRole = user?.role;

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
      {/* Title / Breadcrumb */}
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight capitalize">{pageTitle}</h2>
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 bg-cyan-50 text-cyan-700 text-xs rounded-full font-medium border border-cyan-200">
          <Sparkles className="w-3 h-3 text-cyan-500" />
          <span>Active Academic Term: 2024-25</span>
        </div>
      </div>

      {/* Center Search bar (as in reference image) */}
      <div className="hidden md:flex items-center relative w-72 max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
        <input
          type="text"
          placeholder="Search students, courses, alerts..."
          className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-slate-700"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <Link
          href="/notifications"
          className="relative p-2 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 rounded-full transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User profile menu */}
        <div ref={profileMenuRef} className="relative pl-3 border-l border-slate-200">
          <button
            type="button"
            onClick={() => setIsProfileOpen((open) => !open)}
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-3 rounded-lg p-1 text-left transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <div className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-xs shadow-cyan-sm">
              {displayName.slice(0, 1)}
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-bold text-slate-800 leading-tight">{displayName}</p>
              <p className="text-[11px] text-slate-500 capitalize">{displayRole || ' '}</p>
            </div>
            <ChevronDown className={`hidden lg:block h-3.5 w-3.5 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          {isProfileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
            >
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="text-sm font-bold text-slate-800">{displayName}</p>
                <p className="mt-0.5 text-xs capitalize text-slate-500">{displayRole || 'Guest'}</p>
              </div>
              <div className="space-y-2 px-3 py-3 text-xs">
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Mail className="h-4 w-4 shrink-0 text-cyan-600" />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-500">Email ID</p>
                    <p className="truncate font-semibold text-slate-700">{displayEmail || 'Not available'}</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
