'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface CategoryLineChartProps {
  data: Array<{
    mes: string;
    categorias: Record<string, number>;
  }>;
  title: string;
  selectedCategories?: string[];
}

const COLORS = [
  '#14b8a6', // teal
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#ef4444', // red
  '#10b981', // emerald
  '#8b5cf6', // purple
  '#f97316', // orange
  '#6366f1', // indigo
];

export function CategoryLineChart({ data, title, selectedCategories }: CategoryLineChartProps) {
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

  // Obter todas as categorias únicas
  const allCategories = new Set<string>();
  data.forEach(item => {
    Object.keys(item.categorias).forEach(cat => allCategories.add(cat));
  });

  // Filtrar categorias se especificado
  const categories = selectedCategories && selectedCategories.length > 0
    ? selectedCategories
    : Array.from(allCategories).slice(0, 5); // Top 5 por padrão

  // Formatar dados para o gráfico
  const chartData = data.map(item => {
    const formattedData: any = {
      mes: formatMonth(item.mes).split(' ')[0].substring(0, 3),
    };
    
    categories.forEach(cat => {
      formattedData[cat] = item.categorias[cat] || 0;
    });
    
    return formattedData;
  });

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <h3 className="mb-4 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <ResponsiveContainer width="100%" height={isMobile ? 250 : 350}>
        <LineChart 
          data={chartData}
          margin={{ top: 5, right: isMobile ? 5 : 20, left: isMobile ? -20 : 0, bottom: 5 }}
        >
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
          {categories.map((cat, index) => (
            <Line
              key={cat}
              type="monotone"
              dataKey={cat}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={{ r: isMobile ? 3 : 4 }}
              activeDot={{ r: isMobile ? 5 : 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

