'use client';

import { useEffect, useState } from 'react';
import { MonthlyComparison } from '@/types';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { 
  Lightbulb, 
  TrendingUp, 
  TrendingDown,
  Award,
  AlertCircle,
  Target,
  Zap,
  Calendar
} from 'lucide-react';

interface ComparativeInsightsProps {
  comparison: MonthlyComparison[];
}

interface Insight {
  type: 'success' | 'warning' | 'info' | 'tip';
  icon: any;
  title: string;
  description: string;
}

export function ComparativeInsights({ comparison }: ComparativeInsightsProps) {
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    generateInsights();
  }, [comparison]);

  const generateInsights = () => {
    const newInsights: Insight[] = [];

    if (comparison.length < 2) {
      return;
    }

    // 1. Streak de meses positivos
    let positiveStreak = 0;
    let currentStreak = 0;
    for (let i = comparison.length - 1; i >= 0; i--) {
      if (comparison[i].saldo >= 0) {
        currentStreak++;
      } else {
        break;
      }
    }
    positiveStreak = currentStreak;

    if (positiveStreak >= 3) {
      newInsights.push({
        type: 'success',
        icon: Award,
        title: `${positiveStreak} meses consecutivos positivos!`,
        description: `Parabéns! Você mantém saldo positivo há ${positiveStreak} meses seguidos.`,
      });
    }

    // 2. Tendência de gastos
    const lastThree = comparison.slice(-3);
    if (lastThree.length === 3) {
      const trend = lastThree.every((m, i) => i === 0 || m.gastos <= lastThree[i - 1].gastos);
      if (trend) {
        newInsights.push({
          type: 'success',
          icon: TrendingDown,
          title: 'Redução consistente de gastos',
          description: `Seus gastos diminuíram nos últimos 3 meses consecutivos. Continue assim!`,
        });
      }
    }

    // 3. Melhor mês recente
    const lastSixMonths = comparison.slice(-6);
    const bestMonth = lastSixMonths.reduce((best, current) => 
      current.saldo > best.saldo ? current : best
    );
    const lastMonth = comparison[comparison.length - 1];
    
    if (bestMonth.mes === lastMonth.mes && lastMonth.saldo > 0) {
      newInsights.push({
        type: 'success',
        icon: Zap,
        title: 'Melhor mês do semestre!',
        description: `${formatMonth(bestMonth.mes)} foi seu melhor mês com ${formatCurrency(bestMonth.saldo)} de saldo.`,
      });
    }

    // 4. Alerta de queda de entradas
    const lastTwoMonths = comparison.slice(-2);
    if (lastTwoMonths.length === 2) {
      const [previous, current] = lastTwoMonths;
      const entradaDrop = ((current.entradas - previous.entradas) / previous.entradas) * 100;
      
      if (entradaDrop < -15) {
        newInsights.push({
          type: 'warning',
          icon: AlertCircle,
          title: 'Queda significativa nas entradas',
          description: `Suas entradas caíram ${Math.abs(entradaDrop).toFixed(0)}% em relação ao mês anterior.`,
        });
      }
    }

    // 5. Média de economia
    const avgSavings = comparison.reduce((sum, m) => sum + m.saldo, 0) / comparison.length;
    const avgEntradas = comparison.reduce((sum, m) => sum + m.entradas, 0) / comparison.length;
    const savingsRate = avgEntradas > 0 ? (avgSavings / avgEntradas) * 100 : 0;

    if (savingsRate > 15) {
      newInsights.push({
        type: 'tip',
        icon: Target,
        title: `Taxa de economia: ${savingsRate.toFixed(0)}%`,
        description: `Você está economizando em média ${formatCurrency(avgSavings)} por mês. Excelente gestão!`,
      });
    } else if (savingsRate < 5 && savingsRate > 0) {
      newInsights.push({
        type: 'info',
        icon: Lightbulb,
        title: 'Oportunidade de melhoria',
        description: `Sua taxa de economia é ${savingsRate.toFixed(0)}%. Considere revisar gastos não essenciais.`,
      });
    }

    // 6. Volatilidade alta
    const avgGastos = comparison.reduce((sum, m) => sum + m.gastos, 0) / comparison.length;
    const variance = comparison.reduce((sum, m) => sum + Math.pow(m.gastos - avgGastos, 2), 0) / comparison.length;
    const stdDev = Math.sqrt(variance);
    const volatility = avgGastos > 0 ? (stdDev / avgGastos) * 100 : 0;

    if (volatility > 30) {
      newInsights.push({
        type: 'info',
        icon: Calendar,
        title: 'Gastos variáveis detectados',
        description: `Seus gastos variam bastante (${volatility.toFixed(0)}% de volatilidade). Planeje-se para meses atípicos.`,
      });
    }

    // 7. Crescimento de entradas
    const firstHalf = comparison.slice(0, Math.floor(comparison.length / 2));
    const secondHalf = comparison.slice(Math.floor(comparison.length / 2));
    const avgEntradasFirst = firstHalf.reduce((sum, m) => sum + m.entradas, 0) / firstHalf.length;
    const avgEntradasSecond = secondHalf.reduce((sum, m) => sum + m.entradas, 0) / secondHalf.length;
    const growthRate = avgEntradasFirst > 0 ? ((avgEntradasSecond - avgEntradasFirst) / avgEntradasFirst) * 100 : 0;

    if (growthRate > 10) {
      newInsights.push({
        type: 'success',
        icon: TrendingUp,
        title: 'Crescimento de entradas',
        description: `Suas entradas aumentaram ${growthRate.toFixed(0)}% na segunda metade do período analisado.`,
      });
    }

    setInsights(newInsights.slice(0, 6)); // Máximo 6 insights
  };

  if (insights.length === 0) {
    return null;
  }

  const getColors = (type: string) => {
    switch (type) {
      case 'success':
        return {
          border: 'border-emerald-200 dark:border-emerald-800',
          bg: 'bg-emerald-50/50 dark:bg-emerald-900/20',
          icon: 'text-emerald-600 dark:text-emerald-400',
          iconBg: 'bg-gradient-to-br from-emerald-400 to-teal-500'
        };
      case 'warning':
        return {
          border: 'border-amber-200 dark:border-amber-800',
          bg: 'bg-amber-50/50 dark:bg-amber-900/20',
          icon: 'text-amber-600 dark:text-amber-400',
          iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500'
        };
      case 'info':
        return {
          border: 'border-blue-200 dark:border-blue-800',
          bg: 'bg-blue-50/50 dark:bg-blue-900/20',
          icon: 'text-blue-600 dark:text-blue-400',
          iconBg: 'bg-gradient-to-br from-blue-400 to-cyan-500'
        };
      case 'tip':
        return {
          border: 'border-purple-200 dark:border-purple-800',
          bg: 'bg-purple-50/50 dark:bg-purple-900/20',
          icon: 'text-purple-600 dark:text-purple-400',
          iconBg: 'bg-gradient-to-br from-purple-400 to-indigo-500'
        };
      default:
        return {
          border: 'border-slate-200 dark:border-slate-700',
          bg: 'bg-slate-50/50 dark:bg-slate-800/50',
          icon: 'text-slate-600 dark:text-slate-400',
          iconBg: 'bg-gradient-to-br from-slate-400 to-gray-500'
        };
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-5 sm:p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-5">
        <div className="rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 p-2.5 shadow-md">
          <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 text-white drop-shadow-sm" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Insights Inteligentes
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Análise personalizada do seu comportamento financeiro
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          const colors = getColors(insight.type);
          
          return (
            <div
              key={index}
              className={`group/item rounded-xl ${colors.bg} border ${colors.border} p-4 hover:shadow-md transition-all duration-200 hover:scale-[1.02]`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 rounded-lg ${colors.iconBg} p-2 shadow-sm`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {insight.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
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




