'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CategoryData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface CategoryPieChartProps {
  data: CategoryData[];
  title: string;
}

const COLORS = [
  '#14b8a6', // teal
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f97316', // orange
  '#0ea5e9', // sky
  '#84cc16', // lime
  '#ef4444', // red
  '#8b5cf6', // purple
  '#64748b', // slate
  '#6366f1', // indigo
  '#22c55e', // green
];

export function CategoryPieChart({ data, title }: CategoryPieChartProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex h-[250px] sm:h-[300px] items-center justify-center rounded-lg border bg-card p-4 sm:p-6 dark:border-gray-800">
        <p className="text-sm text-muted-foreground">Nenhum dado disponível</p>
      </div>
    );
  }

  const chartData = data.slice(0, isMobile ? 5 : 10).map((item) => ({
    name: item.categoria,
    value: item.total,
    percentual: item.percentual,
  }));

  // Função para renderizar label customizado (apenas percentual dentro das fatias maiores)
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    // Só mostra o percentual se for maior que 5% (mais fatias visíveis)
    if (percent < 0.05) return null;
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="font-bold text-xs sm:text-sm drop-shadow-lg"
        style={{ 
          textShadow: '0 2px 4px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.8)',
          paintOrder: 'stroke fill',
          stroke: 'rgba(0,0,0,0.5)',
          strokeWidth: '0.5px'
        }}
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <h3 className="mb-4 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <ResponsiveContainer width="100%" height={isMobile ? 280 : 350}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={isMobile ? false : renderCustomLabel}
            outerRadius={isMobile ? 70 : 100}
            innerRadius={isMobile ? 35 : 50}
            paddingAngle={2}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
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
            wrapperStyle={{ 
              fontSize: isMobile ? '10px' : '12px',
              paddingTop: '15px',
              maxHeight: '100px',
              overflowY: 'auto',
            }}
            iconSize={isMobile ? 8 : 10}
            formatter={(value) => {
              // Trunca textos muito longos na legenda
              return value.length > 20 ? value.substring(0, 20) + '...' : value;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
