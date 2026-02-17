'use client';

import { useEffect, useState } from 'react';
import { MonthlyComparison } from '@/types';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Award,
  AlertCircle,
  CheckCircle,
  Zap
} from 'lucide-react';

interface FinancialHealthScoreProps {
  comparison: MonthlyComparison[];
}

interface HealthMetrics {
  score: number;
  level: 'excellent' | 'good' | 'average' | 'poor';
  savingsRate: number;
  consistency: number;
  growthRate: number;
  volatility: number;
}

export function FinancialHealthScore({ comparison }: FinancialHealthScoreProps) {
  const [metrics, setMetrics] = useState<HealthMetrics | null>(null);

  useEffect(() => {
    calculateHealth();
  }, [comparison]);

  const calculateHealth = () => {
    if (comparison.length < 2) {
      setMetrics(null);
      return;
    }

    // 1. Taxa de Economia Média (0-30 pontos)
    const avgSavingsRate = comparison.reduce((sum, m) => {
      const rate = m.entradas > 0 ? (m.saldo / m.entradas) * 100 : 0;
      return sum + rate;
    }, 0) / comparison.length;
    const savingsScore = Math.min(30, Math.max(0, avgSavingsRate * 1.5));

    // 2. Consistência (0-25 pontos) - baseado em meses positivos
    const positiveMonths = comparison.filter(m => m.saldo >= 0).length;
    const consistencyScore = (positiveMonths / comparison.length) * 25;

    // 3. Crescimento de Entradas (0-25 pontos)
    const firstHalf = comparison.slice(0, Math.floor(comparison.length / 2));
    const secondHalf = comparison.slice(Math.floor(comparison.length / 2));
    const avgEntradasFirst = firstHalf.reduce((sum, m) => sum + m.entradas, 0) / firstHalf.length;
    const avgEntradasSecond = secondHalf.reduce((sum, m) => sum + m.entradas, 0) / secondHalf.length;
    const growthRate = avgEntradasFirst > 0 ? ((avgEntradasSecond - avgEntradasFirst) / avgEntradasFirst) * 100 : 0;
    const growthScore = Math.min(25, Math.max(0, 12.5 + (growthRate * 0.5)));

    // 4. Baixa Volatilidade de Gastos (0-20 pontos)
    const avgGastos = comparison.reduce((sum, m) => sum + m.gastos, 0) / comparison.length;
    const variance = comparison.reduce((sum, m) => sum + Math.pow(m.gastos - avgGastos, 2), 0) / comparison.length;
    const stdDev = Math.sqrt(variance);
    const volatility = avgGastos > 0 ? (stdDev / avgGastos) * 100 : 0;
    const volatilityScore = Math.max(0, 20 - volatility);

    const totalScore = Math.round(savingsScore + consistencyScore + growthScore + volatilityScore);

    let level: 'excellent' | 'good' | 'average' | 'poor';
    if (totalScore >= 80) level = 'excellent';
    else if (totalScore >= 60) level = 'good';
    else if (totalScore >= 40) level = 'average';
    else level = 'poor';

    setMetrics({
      score: totalScore,
      level,
      savingsRate: avgSavingsRate,
      consistency: (positiveMonths / comparison.length) * 100,
      growthRate,
      volatility,
    });
  };

  if (!metrics) {
    return null;
  }

  const getScoreColor = () => {
    switch (metrics.level) {
      case 'excellent': return 'from-emerald-500 to-teal-500';
      case 'good': return 'from-blue-500 to-cyan-500';
      case 'average': return 'from-amber-500 to-orange-500';
      case 'poor': return 'from-red-500 to-rose-500';
    }
  };

  const getScoreText = () => {
    switch (metrics.level) {
      case 'excellent': return 'Excelente';
      case 'good': return 'Bom';
      case 'average': return 'Regular';
      case 'poor': return 'Precisa Atenção';
    }
  };

  const getScoreIcon = () => {
    switch (metrics.level) {
      case 'excellent': return Award;
      case 'good': return CheckCircle;
      case 'average': return Activity;
      case 'poor': return AlertCircle;
    }
  };

  const ScoreIcon = getScoreIcon();

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Header */}
      <div className="relative mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`rounded-2xl bg-gradient-to-br ${getScoreColor()} p-3 shadow-lg`}>
            <Zap className="h-6 w-6 text-white drop-shadow-md" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              Score de Saúde Financeira
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Análise do período selecionado
            </p>
          </div>
        </div>
      </div>

      {/* Score Circle */}
      <div className="relative mb-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex-shrink-0">
          {/* Background Circle */}
          <svg className="h-32 w-32 sm:h-40 sm:w-40 transform -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="60"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-slate-200 dark:text-slate-700"
            />
            {/* Progress Circle */}
            <circle
              cx="50%"
              cy="50%"
              r="60"
              stroke="url(#scoreGradient)"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${(metrics.score / 100) * 377} 377`}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" className={`stop-color-${metrics.level}-start`} stopColor={metrics.level === 'excellent' ? '#10b981' : metrics.level === 'good' ? '#3b82f6' : metrics.level === 'average' ? '#f59e0b' : '#ef4444'} />
                <stop offset="100%" className={`stop-color-${metrics.level}-end`} stopColor={metrics.level === 'excellent' ? '#14b8a6' : metrics.level === 'good' ? '#06b6d4' : metrics.level === 'average' ? '#f97316' : '#f43f5e'} />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Score Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <ScoreIcon className={`h-8 w-8 mb-1 ${metrics.level === 'excellent' ? 'text-emerald-600' : metrics.level === 'good' ? 'text-blue-600' : metrics.level === 'average' ? 'text-amber-600' : 'text-red-600'}`} />
            <span className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">
              {metrics.score}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
              de 100
            </span>
          </div>
        </div>

        {/* Status & Description */}
        <div className="flex-1 text-center sm:text-left">
          <div className={`inline-block px-4 py-2 rounded-full bg-gradient-to-r ${getScoreColor()} mb-3`}>
            <span className="text-sm sm:text-base font-bold text-white drop-shadow-sm">
              {getScoreText()}
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {metrics.level === 'excellent' && 'Parabéns! Sua saúde financeira está excelente. Continue assim!'}
            {metrics.level === 'good' && 'Boa gestão financeira! Pequenos ajustes podem te levar à excelência.'}
            {metrics.level === 'average' && 'Sua situação é estável, mas há espaço para melhorias significativas.'}
            {metrics.level === 'poor' && 'Atenção necessária. Revise seus gastos e planeje melhor suas finanças.'}
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl bg-white/60 dark:bg-slate-800/60 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Economia
            </span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.savingsRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">Taxa média</p>
        </div>

        <div className="rounded-xl bg-white/60 dark:bg-slate-800/60 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Consistência
            </span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.consistency.toFixed(0)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">Meses positivos</p>
        </div>

        <div className="rounded-xl bg-white/60 dark:bg-slate-800/60 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center gap-2 mb-1">
            {metrics.growthRate >= 0 ? (
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            )}
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Crescimento
            </span>
          </div>
          <p className={`text-lg sm:text-xl font-bold ${metrics.growthRate >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {metrics.growthRate >= 0 ? '+' : ''}{metrics.growthRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">Em entradas</p>
        </div>

        <div className="rounded-xl bg-white/60 dark:bg-slate-800/60 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Volatilidade
            </span>
          </div>
          <p className={`text-lg sm:text-xl font-bold ${metrics.volatility < 20 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {metrics.volatility.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            {metrics.volatility < 20 ? 'Baixa' : 'Média-Alta'}
          </p>
        </div>
      </div>
    </div>
  );
}




