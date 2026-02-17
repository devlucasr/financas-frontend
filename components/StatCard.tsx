import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
  variant?: 'green' | 'red' | 'blue' | 'purple';
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendValue,
  className,
  variant = 'blue',
}: StatCardProps) {
  const trendColors = {
    up: 'text-emerald-600 dark:text-emerald-400',
    down: 'text-rose-600 dark:text-rose-400',
    neutral: 'text-slate-600 dark:text-slate-400',
  };

  const variantStyles = {
    green: 'from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-100 dark:border-emerald-900/30',
    red: 'from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 border-rose-100 dark:border-rose-900/30',
    blue: 'from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-100 dark:border-blue-900/30',
    purple: 'from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 border-purple-100 dark:border-purple-900/30',
  };

  const iconBgStyles = {
    green: 'bg-gradient-to-br from-emerald-400 to-teal-500',
    red: 'bg-gradient-to-br from-rose-400 to-pink-500',
    blue: 'bg-gradient-to-br from-blue-400 to-cyan-500',
    purple: 'bg-gradient-to-br from-purple-400 to-indigo-500',
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-gradient-to-br p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5',
        variantStyles[variant],
        className
      )}
    >
      {/* Efeito de brilho no hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
            {title}
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            {value}
          </h3>
          {description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate">
              {description}
            </p>
          )}
          {trend && trendValue && (
            <p className={cn('mt-2 text-xs sm:text-sm font-semibold', trendColors[trend])}>
              {trendValue}
            </p>
          )}
        </div>
        <div className={cn(
          'flex-shrink-0 rounded-2xl p-3 sm:p-4 shadow-lg transform transition-transform duration-300 group-hover:scale-110',
          iconBgStyles[variant]
        )}>
          <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-white drop-shadow-md" />
        </div>
      </div>
    </div>
  );
}
