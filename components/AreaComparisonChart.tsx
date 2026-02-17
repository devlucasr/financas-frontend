'use client';

import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonthlyComparison } from '@/types';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

interface AreaComparisonChartProps {
  data: MonthlyComparison[];
  title: string;
}

export function AreaComparisonChart({ data, title }: AreaComparisonChartProps) {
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
    mes: formatMonth(item.mes).split(' ')[0].substring(0, 3),
    Entradas: item.entradas,
    Gastos: item.gastos,
    Saldo: item.saldo,
  }));

  // Calcular tendências
  const avgSaldo = data.reduce((sum, m) => sum + m.saldo, 0) / data.length;
  const lastSaldo = data[data.length - 1]?.saldo || 0;
  const trend = lastSaldo >= avgSaldo;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 p-2.5 shadow-md">
            <TrendingUp className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Visualização suavizada da evolução
            </p>
          </div>
        </div>
        
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full ${
          trend ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-rose-100 dark:bg-rose-900/30'
        }`}>
          <span className={`text-xs font-semibold ${
            trend ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
          }`}>
            {trend ? 'Tendência Positiva' : 'Tendência Negativa'}
          </span>
        </div>
      </div>

      <div className="relative">
        <ResponsiveContainer width="100%" height={isMobile ? 280 : 380}>
          <AreaChart 
            data={chartData} 
            margin={{ top: 10, right: isMobile ? 5 : 20, left: isMobile ? -20 : 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorEntradas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb" 
              className="dark:stroke-slate-700" 
              opacity={0.5} 
            />
            <XAxis 
              dataKey="mes" 
              tick={{ 
                fontSize: isMobile ? 11 : 12,
                fill: 'currentColor'
              }}
              className="text-slate-600 dark:text-slate-400"
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={{ stroke: '#e5e7eb' }}
            />
            <YAxis 
              tickFormatter={(value) => isMobile ? `${(value / 1000).toFixed(0)}k` : `R$ ${(value / 1000).toFixed(0)}k`}
              tick={{ 
                fontSize: isMobile ? 10 : 12,
                fill: 'currentColor'
              }}
              className="text-slate-600 dark:text-slate-400"
              width={isMobile ? 40 : 60}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={{ stroke: '#e5e7eb' }}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(8px)',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: isMobile ? '12px' : '14px',
                padding: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
              wrapperClassName="dark:text-gray-900"
              labelStyle={{ 
                fontWeight: 'bold', 
                marginBottom: '4px',
                color: '#1f2937'
              }}
            />
            <Legend 
              wrapperStyle={{ 
                fontSize: isMobile ? '11px' : '13px',
                paddingTop: '15px'
              }}
              iconSize={isMobile ? 10 : 12}
              iconType="circle"
            />
            <Area 
              type="monotone" 
              dataKey="Entradas" 
              stroke="#10b981" 
              strokeWidth={2.5}
              fillOpacity={1} 
              fill="url(#colorEntradas)"
              dot={{ r: isMobile ? 3 : 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: isMobile ? 5 : 7 }}
            />
            <Area 
              type="monotone" 
              dataKey="Gastos" 
              stroke="#ef4444" 
              strokeWidth={2.5}
              fillOpacity={1} 
              fill="url(#colorGastos)"
              dot={{ r: isMobile ? 3 : 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: isMobile ? 5 : 7 }}
            />
            <Area 
              type="monotone" 
              dataKey="Saldo" 
              stroke="#6366f1" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorSaldo)"
              dot={{ r: isMobile ? 4 : 5, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: isMobile ? 6 : 8 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Summary */}
      <div className="relative mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-2 sm:p-3 border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-0.5">
            Média Entradas
          </p>
          <p className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-100">
            {formatCurrency(data.reduce((sum, m) => sum + m.entradas, 0) / data.length)}
          </p>
        </div>
        <div className="rounded-lg bg-rose-50 dark:bg-rose-900/20 p-2 sm:p-3 border border-rose-200 dark:border-rose-800">
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 mb-0.5">
            Média Gastos
          </p>
          <p className="text-sm sm:text-base font-bold text-rose-900 dark:text-rose-100">
            {formatCurrency(data.reduce((sum, m) => sum + m.gastos, 0) / data.length)}
          </p>
        </div>
        <div className="rounded-lg bg-indigo-50 dark:bg-indigo-900/20 p-2 sm:p-3 border border-indigo-200 dark:border-indigo-800">
          <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-0.5">
            Média Saldo
          </p>
          <p className="text-sm sm:text-base font-bold text-indigo-900 dark:text-indigo-100">
            {formatCurrency(avgSaldo)}
          </p>
        </div>
      </div>
    </div>
  );
}




