'use client';

import { useEffect, useState } from 'react';
import { MonthlyComparison } from '@/types';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { 
  TrendingUp, 
  TrendingDown,
  Award,
  AlertTriangle,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

interface TrendAnalysisCardsProps {
  comparison: MonthlyComparison[];
}

interface TrendMetrics {
  bestMonth: { mes: string; saldo: number };
  worstMonth: { mes: string; saldo: number };
  volatility: number;
  trend: 'improving' | 'stable' | 'declining';
  trendPercentage: number;
}

export function TrendAnalysisCards({ comparison }: TrendAnalysisCardsProps) {
  const [metrics, setMetrics] = useState<TrendMetrics | null>(null);

  useEffect(() => {
    analyzeMetrics();
  }, [comparison]);

  const analyzeMetrics = () => {
    if (comparison.length < 2) {
      setMetrics(null);
      return;
    }

    // Melhor e pior mês
    let bestMonth = comparison[0];
    let worstMonth = comparison[0];
    
    comparison.forEach(month => {
      if (month.saldo > bestMonth.saldo) bestMonth = month;
      if (month.saldo < worstMonth.saldo) worstMonth = month;
    });

    // Volatilidade (desvio padrão dos gastos)
    const avgGastos = comparison.reduce((sum, m) => sum + m.gastos, 0) / comparison.length;
    const variance = comparison.reduce((sum, m) => sum + Math.pow(m.gastos - avgGastos, 2), 0) / comparison.length;
    const stdDev = Math.sqrt(variance);
    const volatility = avgGastos > 0 ? (stdDev / avgGastos) * 100 : 0;

    // Tendência (primeira metade vs segunda metade)
    const midPoint = Math.floor(comparison.length / 2);
    const firstHalf = comparison.slice(0, midPoint);
    const secondHalf = comparison.slice(midPoint);
    
    const avgSaldoFirst = firstHalf.reduce((sum, m) => sum + m.saldo, 0) / firstHalf.length;
    const avgSaldoSecond = secondHalf.reduce((sum, m) => sum + m.saldo, 0) / secondHalf.length;
    
    const trendPercentage = avgSaldoFirst !== 0 
      ? ((avgSaldoSecond - avgSaldoFirst) / Math.abs(avgSaldoFirst)) * 100 
      : 0;

    let trend: 'improving' | 'stable' | 'declining';
    if (trendPercentage > 5) trend = 'improving';
    else if (trendPercentage < -5) trend = 'declining';
    else trend = 'stable';

    setMetrics({
      bestMonth: { mes: bestMonth.mes, saldo: bestMonth.saldo },
      worstMonth: { mes: worstMonth.mes, saldo: worstMonth.saldo },
      volatility,
      trend,
      trendPercentage,
    });
  };

  if (!metrics) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {/* Melhor Mês */}
      <div className="group relative overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/20 dark:via-teal-950/20 dark:to-emerald-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-start justify-between mb-3">
          <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 p-2.5 shadow-md">
            <Award className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>

        <div className="relative">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
            Melhor Mês
          </p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300 mb-1">
            {formatCurrency(metrics.bestMonth.saldo)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
            {formatMonth(metrics.bestMonth.mes)}
          </p>
        </div>
      </div>

      {/* Pior Mês */}
      <div className="group relative overflow-hidden rounded-xl border border-rose-100 dark:border-rose-900/30 bg-gradient-to-br from-rose-50 via-pink-50 to-rose-50 dark:from-rose-950/20 dark:via-pink-950/20 dark:to-rose-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-start justify-between mb-3">
          <div className="rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 p-2.5 shadow-md">
            <AlertTriangle className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <TrendingDown className="h-5 w-5 text-rose-600 dark:text-rose-400" />
        </div>

        <div className="relative">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
            Pior Mês
          </p>
          <p className={`text-xl sm:text-2xl font-bold mb-1 ${metrics.worstMonth.saldo >= 0 ? 'text-rose-700 dark:text-rose-300' : 'text-rose-700 dark:text-rose-300'}`}>
            {formatCurrency(metrics.worstMonth.saldo)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
            {formatMonth(metrics.worstMonth.mes)}
          </p>
        </div>
      </div>

      {/* Volatilidade */}
      <div className="group relative overflow-hidden rounded-xl border border-purple-100 dark:border-purple-900/30 bg-gradient-to-br from-purple-50 via-violet-50 to-purple-50 dark:from-purple-950/20 dark:via-violet-950/20 dark:to-purple-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-start justify-between mb-3">
          <div className="rounded-xl bg-gradient-to-br from-purple-400 to-violet-500 p-2.5 shadow-md">
            <Activity className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          {metrics.volatility < 20 ? (
            <TrendingDown className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          )}
        </div>

        <div className="relative">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
            Volatilidade
          </p>
          <p className={`text-xl sm:text-2xl font-bold mb-1 ${metrics.volatility < 20 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
            {metrics.volatility.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {metrics.volatility < 10 ? 'Muito estável' : metrics.volatility < 20 ? 'Estável' : metrics.volatility < 30 ? 'Moderada' : 'Alta'}
          </p>
        </div>
      </div>

      {/* Tendência Geral */}
      <div className={`group relative overflow-hidden rounded-xl border ${
        metrics.trend === 'improving' ? 'border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50 dark:from-blue-950/20 dark:via-cyan-950/20 dark:to-blue-950/20' :
        metrics.trend === 'declining' ? 'border-orange-100 dark:border-orange-900/30 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50 dark:from-orange-950/20 dark:via-amber-950/20 dark:to-orange-950/20' :
        'border-slate-100 dark:border-slate-700/30 bg-gradient-to-br from-slate-50 via-gray-50 to-slate-50 dark:from-slate-900/20 dark:via-gray-900/20 dark:to-slate-900/20'
      } p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}>
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-start justify-between mb-3">
          <div className={`rounded-xl ${
            metrics.trend === 'improving' ? 'bg-gradient-to-br from-blue-400 to-cyan-500' :
            metrics.trend === 'declining' ? 'bg-gradient-to-br from-orange-400 to-amber-500' :
            'bg-gradient-to-br from-slate-400 to-gray-500'
          } p-2.5 shadow-md`}>
            {metrics.trend === 'improving' && <ArrowUpRight className="h-5 w-5 text-white drop-shadow-sm" />}
            {metrics.trend === 'declining' && <ArrowDownRight className="h-5 w-5 text-white drop-shadow-sm" />}
            {metrics.trend === 'stable' && <Minus className="h-5 w-5 text-white drop-shadow-sm" />}
          </div>
          {metrics.trend === 'improving' && <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
          {metrics.trend === 'declining' && <TrendingDown className="h-5 w-5 text-orange-600 dark:text-orange-400" />}
          {metrics.trend === 'stable' && <Minus className="h-5 w-5 text-slate-600 dark:text-slate-400" />}
        </div>

        <div className="relative">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
            Tendência Geral
          </p>
          <p className={`text-xl sm:text-2xl font-bold mb-1 ${
            metrics.trend === 'improving' ? 'text-blue-700 dark:text-blue-300' :
            metrics.trend === 'declining' ? 'text-orange-700 dark:text-orange-300' :
            'text-slate-700 dark:text-slate-300'
          }`}>
            {metrics.trend === 'improving' ? 'Melhorando' : metrics.trend === 'declining' ? 'Piorando' : 'Estável'}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {metrics.trendPercentage >= 0 ? '+' : ''}{metrics.trendPercentage.toFixed(1)}% no período
          </p>
        </div>
      </div>
    </div>
  );
}




