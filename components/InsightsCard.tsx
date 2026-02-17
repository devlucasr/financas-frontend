'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, AlertCircle, Sparkles } from 'lucide-react';
import { Transaction, TransactionType } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface InsightsCardProps {
  currentMonthTransactions: Transaction[];
  previousMonthTransactions: Transaction[];
}

interface Insight {
  type: 'positive' | 'negative' | 'neutral' | 'highlight';
  icon: any;
  title: string;
  description: string;
}

export function InsightsCard({ currentMonthTransactions, previousMonthTransactions }: InsightsCardProps) {
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    generateInsights();
  }, [currentMonthTransactions, previousMonthTransactions]);

  const generateInsights = () => {
    const newInsights: Insight[] = [];

    // Análise 1: Categoria com maior crescimento/redução
    const currentGastos = currentMonthTransactions.filter(t => t.tipo === TransactionType.GASTO);
    const previousGastos = previousMonthTransactions.filter(t => t.tipo === TransactionType.GASTO);

    const currentByCategory = groupByCategory(currentGastos);
    const previousByCategory = groupByCategory(previousGastos);

    let maxVariation = 0;
    let maxVariationCategory = '';
    let isPositive = false;

    Object.keys(currentByCategory).forEach(cat => {
      const current = currentByCategory[cat];
      const previous = previousByCategory[cat] || 0;
      
      if (previous > 0) {
        const variation = ((current - previous) / previous) * 100;
        if (Math.abs(variation) > Math.abs(maxVariation)) {
          maxVariation = variation;
          maxVariationCategory = cat;
          isPositive = variation < 0; // Redução é positiva
        }
      }
    });

    if (maxVariationCategory && Math.abs(maxVariation) > 10) {
      newInsights.push({
        type: isPositive ? 'positive' : 'negative',
        icon: isPositive ? TrendingDown : TrendingUp,
        title: `${maxVariationCategory} ${isPositive ? 'diminuiu' : 'aumentou'}`,
        description: `${Math.abs(maxVariation).toFixed(0)}% ${isPositive ? 'menos' : 'mais'} que o mês anterior`,
      });
    }

    // Análise 2: Dia da semana com mais gastos
    const dayOfWeekSpending = analyzeDayOfWeek(currentGastos);
    if (dayOfWeekSpending.day) {
      newInsights.push({
        type: 'neutral',
        icon: AlertCircle,
        title: `${dayOfWeekSpending.day} é seu dia de maior gasto`,
        description: `${formatCurrency(dayOfWeekSpending.total)} em média`,
      });
    }

    // Análise 3: Taxa de economia
    const currentEntradas = currentMonthTransactions
      .filter(t => t.tipo === TransactionType.ENTRADA)
      .reduce((sum, t) => sum + t.valor, 0);
    
    const currentTotalGastos = currentGastos.reduce((sum, t) => sum + t.valor, 0);
    const savingsRate = currentEntradas > 0 ? ((currentEntradas - currentTotalGastos) / currentEntradas) * 100 : 0;

    if (savingsRate > 20) {
      newInsights.push({
        type: 'highlight',
        icon: Sparkles,
        title: 'Excelente taxa de economia!',
        description: `Você está economizando ${savingsRate.toFixed(0)}% das suas entradas`,
      });
    } else if (savingsRate < 0) {
      newInsights.push({
        type: 'negative',
        icon: AlertCircle,
        title: 'Atenção ao saldo',
        description: 'Seus gastos superaram as entradas este mês',
      });
    }

    // Análise 4: Forma de pagamento mais usada
    const paymentMethods = analyzePaymentMethods(currentGastos);
    if (paymentMethods.mostUsed) {
      newInsights.push({
        type: 'neutral',
        icon: Sparkles,
        title: `${paymentMethods.mostUsed} é seu método preferido`,
        description: `${paymentMethods.count} transações (${paymentMethods.percentage.toFixed(0)}%)`,
      });
    }

    setInsights(newInsights.slice(0, 4)); // Máximo 4 insights
  };

  const groupByCategory = (transactions: Transaction[]) => {
    return transactions.reduce((acc, t) => {
      acc[t.categoria] = (acc[t.categoria] || 0) + t.valor;
      return acc;
    }, {} as Record<string, number>);
  };

  const analyzeDayOfWeek = (transactions: Transaction[]) => {
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const dayTotals: Record<string, number> = {};
    const dayCounts: Record<string, number> = {};

    transactions.forEach(t => {
      const day = days[new Date(t.data).getDay()];
      dayTotals[day] = (dayTotals[day] || 0) + t.valor;
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });

    let maxDay = '';
    let maxTotal = 0;

    Object.keys(dayTotals).forEach(day => {
      const avg = dayTotals[day] / (dayCounts[day] || 1);
      if (avg > maxTotal) {
        maxTotal = avg;
        maxDay = day;
      }
    });

    return { day: maxDay, total: maxTotal };
  };

  const analyzePaymentMethods = (transactions: Transaction[]) => {
    const methods: Record<string, number> = {};
    
    transactions.forEach(t => {
      if (t.forma_pagamento) {
        methods[t.forma_pagamento] = (methods[t.forma_pagamento] || 0) + 1;
      }
    });

    let mostUsed = '';
    let maxCount = 0;

    Object.keys(methods).forEach(method => {
      if (methods[method] > maxCount) {
        maxCount = methods[method];
        mostUsed = method;
      }
    });

    const total = transactions.length;
    const percentage = total > 0 ? (maxCount / total) * 100 : 0;

    return { mostUsed, count: maxCount, percentage };
  };

  if (insights.length === 0) {
    return null;
  }

  const getColors = (type: string) => {
    switch (type) {
      case 'positive':
        return 'border-green-500 bg-green-50 dark:bg-green-950/30';
      case 'negative':
        return 'border-red-500 bg-red-50 dark:bg-red-950/30';
      case 'highlight':
        return 'border-teal-500 bg-teal-50 dark:bg-teal-950/30';
      default:
        return 'border-blue-500 bg-blue-50 dark:bg-blue-950/30';
    }
  };

  const getIconColors = (type: string) => {
    switch (type) {
      case 'positive':
        return 'text-green-600 dark:text-green-400';
      case 'negative':
        return 'text-red-600 dark:text-red-400';
      case 'highlight':
        return 'text-teal-600 dark:text-teal-400';
      default:
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-teal-100 dark:border-teal-900/30 bg-gradient-to-br from-teal-50 via-cyan-50 to-teal-50 dark:from-teal-950/20 dark:via-cyan-950/20 dark:to-teal-950/20 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 p-2.5 shadow-md">
          <Sparkles className="h-5 w-5 text-white drop-shadow-sm" />
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
          Insights do Mês
        </h3>
      </div>
      
      <div className="relative space-y-2.5">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div
              key={index}
              className="group/item rounded-xl bg-white/60 dark:bg-slate-800/60 p-3.5 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
            >
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 rounded-lg p-2 ${getColors(insight.type).split(' ')[0]} bg-opacity-20`}>
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${getIconColors(insight.type)}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                    {insight.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {insight.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

