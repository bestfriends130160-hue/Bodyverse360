import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  accent?: string; // tailwind text color class for the icon
  progress?: number; // 0-100
  children?: ReactNode;
}

export function StatCard({ icon: Icon, label, value, sub, accent = 'text-cyan-300', progress, children }: StatCardProps) {
  return (
    <div className="glass-card glass-card-hover animate-fade-up p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 ${accent}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-white">{value}</p>
          </div>
        </div>
      </div>
      {sub && <p className="mt-3 text-xs leading-relaxed text-slate-400">{sub}</p>}
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-all duration-700"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
      {children}
    </div>
  );
}
