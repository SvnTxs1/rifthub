import { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: number; // percentage change
  subtitle?: string;
  color?: 'indigo' | 'green' | 'yellow' | 'red' | 'purple' | 'cyan';
}

const colorMap = {
  indigo: {
    bg: 'from-indigo-500/20 to-indigo-600/5',
    icon: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    text: 'text-indigo-400',
  },
  green: {
    bg: 'from-emerald-500/20 to-emerald-600/5',
    icon: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    text: 'text-emerald-400',
  },
  yellow: {
    bg: 'from-amber-500/20 to-amber-600/5',
    icon: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    text: 'text-amber-400',
  },
  red: {
    bg: 'from-red-500/20 to-red-600/5',
    icon: 'bg-red-500/10 text-red-400 border-red-500/20',
    text: 'text-red-400',
  },
  purple: {
    bg: 'from-purple-500/20 to-purple-600/5',
    icon: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    text: 'text-purple-400',
  },
  cyan: {
    bg: 'from-cyan-500/20 to-cyan-600/5',
    icon: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    text: 'text-cyan-400',
  },
};

export function StatCard({ title, value, icon, trend, subtitle, color = 'indigo' }: StatCardProps) {
  const colors = colorMap[color];

  return (
    <div className={`relative rounded-2xl border border-white/[0.06] bg-gradient-to-br ${colors.bg} p-5 overflow-hidden`}>
      <div className="absolute inset-0 bg-[#111111]/80 rounded-2xl" />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${colors.icon}`}>
            {icon}
          </div>
          {trend !== undefined && (
            <div
              className={`flex items-center gap-1 text-xs font-medium ${
                trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-red-400' : 'text-white/40'
              }`}
            >
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : trend < 0 ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              {trend > 0 ? '+' : ''}{trend}%
            </div>
          )}
        </div>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        <p className="mt-1 text-sm text-white/50">{title}</p>
        {subtitle && <p className="mt-0.5 text-xs text-white/30">{subtitle}</p>}
      </div>
    </div>
  );
}
