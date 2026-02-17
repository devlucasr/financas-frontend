'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonthlyComparison } from '@/types';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface MonthlyComparisonChartProps {
  data: MonthlyComparison[];
  title: string;
}

export function MonthlyComparisonChart({ data, title }: MonthlyComparisonChartProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] sm:h-[400px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Nenhum dado disponível</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    mes: formatMonth(item.mes).split(' ')[0].substring(0, 3), // Abrevia mês
    Entradas: item.entradas,
    Gastos: item.gastos,
    Saldo: item.saldo,
  }));

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <h3 className="mb-4 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <ResponsiveContainer width="100%" height={isMobile ? 250 : 350}>
        <BarChart data={chartData} margin={{ top: 5, right: isMobile ? 5 : 20, left: isMobile ? -20 : 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
          <XAxis 
            dataKey="mes" 
            tick={{ fontSize: isMobile ? 11 : 12 }}
            stroke="#6b7280"
          />
          <YAxis 
            tickFormatter={(value) => isMobile ? `${(value / 1000).toFixed(0)}k` : `R$ ${(value / 1000).toFixed(0)}k`}
            tick={{ fontSize: isMobile ? 10 : 12 }}
            stroke="#6b7280"
            width={isMobile ? 40 : 60}
          />
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              fontSize: isMobile ? '12px' : '14px',
            }}
            wrapperClassName="dark:text-gray-900"
          />
          <Legend 
            wrapperStyle={{ fontSize: isMobile ? '11px' : '12px' }}
            iconSize={isMobile ? 8 : 10}
          />
          <Bar dataKey="Entradas" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Saldo" fill="#14b8a6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
