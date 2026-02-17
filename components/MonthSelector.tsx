'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonth } from '@/lib/utils';

interface MonthSelectorProps {
  currentMonth: string;
  onMonthChange: (month: string) => void;
}

export function MonthSelector({ currentMonth, onMonthChange }: MonthSelectorProps) {
  const handlePrevMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const newMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    onMonthChange(newMonth);
  };

  const handleNextMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    const nextDate = new Date(year, month, 1);
    const newMonth = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    onMonthChange(newMonth);
  };

  const getMonthStatus = () => {
    const now = new Date();
    const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const [currentYear, currentMonthNum] = currentMonth.split('-').map(Number);
    const [nowYear, nowMonthNum] = current.split('-').map(Number);
    
    const currentDate = new Date(currentYear, currentMonthNum - 1);
    const nowDate = new Date(nowYear, nowMonthNum - 1);
    
    if (currentDate > nowDate) return 'future';
    if (currentDate < nowDate) return 'past';
    return 'current';
  };

  const status = getMonthStatus();

  return (
    <div className="flex items-center justify-between rounded-lg border bg-card p-3 sm:p-4 shadow-sm dark:border-gray-800">
      <button
        onClick={handlePrevMonth}
        className="flex items-center gap-1 sm:gap-2 rounded-md px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium transition-colors hover:bg-muted dark:hover:bg-gray-800"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Mês Anterior</span>
        <span className="sm:hidden">Anterior</span>
      </button>

      <div className="flex flex-col items-center">
        <h2 className="text-base sm:text-xl font-bold px-2">{formatMonth(currentMonth)}</h2>
        {status === 'future' && (
          <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
            📅 Prévia (Parcelamentos)
          </span>
        )}
      </div>

      <button
        onClick={handleNextMonth}
        className="flex items-center gap-1 sm:gap-2 rounded-md px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium transition-colors hover:bg-muted dark:hover:bg-gray-800"
      >
        <span className="hidden sm:inline">Próximo Mês</span>
        <span className="sm:hidden">Próximo</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
