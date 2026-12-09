import React from 'react';
import { Megaphone, ArrowUpRight, Clock } from 'lucide-react';
import Link from 'next/link';

export default function NoticeBoard() {
  const notices = [
    {
      id: 1,
      title: 'End Semester Risk Review Session',
      desc: 'Faculty review meetings for high-priority intervention cases will start next Monday.',
      date: '25 May 2024',
      tag: 'Academic',
    },
    {
      id: 2,
      title: 'Model Retraining & Validation Update',
      desc: 'XGBoost v1.0 updated with new semester attendance & internal exam records.',
      date: '18 May 2024',
      tag: 'System',
    },
    {
      id: 3,
      title: 'Peer Mentoring Schedule Finalized',
      desc: 'Students enrolled in the peer tutoring program can check designated slots.',
      date: '12 May 2024',
      tag: 'Intervention',
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-600">
            <Megaphone className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Notice Board</h3>
        </div>
        <Link
          href="/notifications"
          className="text-xs font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-0.5"
        >
          View All
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100 mt-2 flex-1 space-y-2">
        {notices.map((n) => (
          <div key={n.id} className="pt-2 pb-1 hover:bg-slate-50/50 p-2 rounded-xl transition-colors">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-100">
                {n.tag}
              </span>
              <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                <Clock className="w-2.5 h-2.5" />
                {n.date}
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-800 leading-snug hover:text-cyan-600 cursor-pointer">
              {n.title}
            </h4>
            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
