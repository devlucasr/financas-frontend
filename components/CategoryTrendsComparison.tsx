'use client';

import { useEffect, useState } from 'react';
import { getCategoryTrends } from '@/lib/api';
import { TransactionType } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, Sparkles } from 'lucide-react';

interface CategoryTrendsComparisonProps {
  months: string[];
}

interface CategoryChange {
  categoria: string;
  change: number;
  changePercent: number;
  trend: 'up' | 'down';
  firstValue: number;
  lastValue: number;
}

export function CategoryTrendsComparison({ months }: CategoryTrendsComparisonProps) {
  const [topGrowth, setTopGrowth] = useState<CategoryChange[]>([]);
  const [topReduction, setTopReduction] = useState<CategoryChange[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrends();
  }, [months]);

  const loadTrends = async () => {
    if (months.length < 2) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const trends = await getCategoryTrends(months, TransactionType.GASTO);
      
      if (trends.length < 2) {
        setLoading(false);
        return;
      }

      const firstMonth = trends[0];
      const lastMonth = trends[trends.length - 1];

      const changes: CategoryChange[] = [];

      // Analisar mudanças em cada categoria
      const allCategories = new Set([
        ...Object.keys(firstMonth.categorias),
        ...Object.keys(lastMonth.categorias)
      ]);

      allCategories.forEach(cat => {
        const firstValue = firstMonth.categorias[cat] || 0;
        const lastValue = lastMonth.categorias[cat] || 0;
        
        if (firstValue > 0 && lastValue > 0) {
          const change = lastValue - firstValue;
          const changePercent = (change / firstValue) * 100;
          
          changes.push({
            categoria: cat,
            change,
            changePercent,
            trend: change >= 0 ? 'up' : 'down',
            firstValue,
            lastValue,
          });
        }
      });

      // Top 3 crescimento e redução
      const sorted = changes.sort((a, b) => b.changePercent - a.changePercent);
      setTopGrowth(sorted.slice(0, 3));
      setTopReduction(sorted.slice(-3).reverse());
    } catch (error) {
      console.error('Erro ao carregar tendências:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm animate-pulse">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm animate-pulse">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (topGrowth.length === 0 && topReduction.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
      {/* Maiores Crescimentos */}
      <div className="group relative overflow-hidden rounded-2xl border border-rose-100 dark:border-rose-900/30 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 p-2.5 shadow-md">
            <TrendingUp className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Maiores Crescimentos
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Categorias que mais aumentaram
            </p>
          </div>
        </div>

        <div className="relative space-y-3">
          {topGrowth.map((item, index) => (
            <div
              key={item.categoria}
              className="group/item rounded-xl bg-white/70 dark:bg-slate-800/70 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.categoria}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <TrendingUp className="h-4 w-4" />
                  +{item.changePercent.toFixed(0)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{formatCurrency(item.firstValue)} → {formatCurrency(item.lastValue)}</span>
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  +{formatCurrency(item.change)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Maiores Reduções */}
      <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 p-2.5 shadow-md">
            <TrendingDown className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Maiores Reduções
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Categorias que mais diminuíram
            </p>
          </div>
        </div>

        <div className="relative space-y-3">
          {topReduction.map((item, index) => (
            <div
              key={item.categoria}
              className="group/item rounded-xl bg-white/70 dark:bg-slate-800/70 p-3 sm:p-4 border border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.categoria}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                  <TrendingDown className="h-4 w-4" />
                  {item.changePercent.toFixed(0)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{formatCurrency(item.firstValue)} → {formatCurrency(item.lastValue)}</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(item.change)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {topReduction.length > 0 && (
          <div className="relative mt-4 rounded-lg bg-emerald-100/50 dark:bg-emerald-900/20 p-3 border border-emerald-200 dark:border-emerald-800">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Parabéns! Você conseguiu reduzir gastos em {topReduction.length} categorias importantes.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}




