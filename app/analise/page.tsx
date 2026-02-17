'use client';

import { useEffect, useState } from 'react';
import { MonthSelector } from '@/components/MonthSelector';
import { CategoryPieChart } from '@/components/CategoryPieChart';
import { CategoryLineChart } from '@/components/CategoryLineChart';
import {
  getCategoriesData,
  getPaymentMethodsData,
  getMonthlyBalance,
  getCategoryTrends,
} from '@/lib/api';
import { getCurrentMonth, formatCurrency, getPreviousMonths } from '@/lib/utils';
import { CategoryData, TransactionType } from '@/types';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

export default function AnalisePage() {
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [gastosData, setGastosData] = useState<CategoryData[]>([]);
  const [entradasData, setEntradasData] = useState<CategoryData[]>([]);
  const [paymentData, setPaymentData] = useState<CategoryData[]>([]);
  const [totalGastos, setTotalGastos] = useState(0);
  const [gastosTrends, setGastosTrends] = useState<Array<{ mes: string; categorias: Record<string, number> }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      const months = getPreviousMonths(6);
      
      const [gastos, entradas, pagamentos, balance, trends] = await Promise.all([
        getCategoriesData(currentMonth, TransactionType.GASTO),
        getCategoriesData(currentMonth, TransactionType.ENTRADA),
        getPaymentMethodsData(currentMonth),
        getMonthlyBalance(currentMonth),
        getCategoryTrends(months.reverse(), TransactionType.GASTO),
      ]);

      setGastosData(gastos);
      setEntradasData(entradas);
      setPaymentData(pagamentos);
      setTotalGastos(balance.totalGastos);
      setGastosTrends(trends);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando análise...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header com gradiente */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-orange-500/5 rounded-2xl blur-3xl" />
        <div className="relative bg-gradient-to-r from-white/80 to-slate-50/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">
            Análise Detalhada
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
            Visualize seus gastos e entradas por categoria
          </p>
        </div>
      </div>

      {/* Month Selector */}
      <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />

      {/* Insights Rápidos */}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="group relative overflow-hidden rounded-xl border border-rose-100 dark:border-rose-900/30 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 p-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center gap-2 mb-3">
            <div className="rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 p-2 shadow-sm">
              <TrendingDown className="h-4 w-4 text-white" />
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Categoria Top</span>
          </div>
          {gastosData[0] && (
            <div className="relative">
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
                {gastosData[0].categoria}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {formatCurrency(gastosData[0].total)} <span className="font-semibold">({gastosData[0].percentual.toFixed(1)}%)</span>
              </p>
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 p-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center gap-2 mb-3">
            <div className="rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 p-2 shadow-sm">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Fonte Principal</span>
          </div>
          {entradasData[0] && (
            <div className="relative">
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
                {entradasData[0].categoria}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {formatCurrency(entradasData[0].total)} <span className="font-semibold">({entradasData[0].percentual.toFixed(1)}%)</span>
              </p>
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 p-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center gap-2 mb-3">
            <div className="rounded-lg bg-gradient-to-br from-blue-400 to-cyan-500 p-2 shadow-sm">
              <Calendar className="h-4 w-4 text-white" />
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Categorias Ativas</span>
          </div>
          <div className="relative">
            <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {gastosData.length} gastos
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {entradasData.length} entradas registradas
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico de Tendência */}
      <CategoryLineChart 
        data={gastosTrends} 
        title="Evolução de Gastos por Categoria (Últimos 6 Meses)"
        selectedCategories={gastosData.slice(0, 5).map(c => c.categoria)}
      />

      {/* Charts Grid - Distribuição Atual */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        <CategoryPieChart data={gastosData} title="Distribuição de Gastos" />
        <CategoryPieChart data={entradasData} title="Distribuição de Entradas" />
        <CategoryPieChart data={paymentData} title="Formas de Pagamento" />
      </div>

      {/* Top 5 Categorias com Barras */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <h3 className="relative mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Top 5 Categorias de Gastos</h3>
        <div className="space-y-4">
          {gastosData.slice(0, 5).map((item, index) => (
            <div key={item.categoria} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">
                  {index + 1}. {item.categoria}
                </span>
                <span className="text-muted-foreground">
                  {item.percentual.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all"
                    style={{ width: `${item.percentual}%` }}
                  />
                </div>
                <span className="text-sm font-medium">
                  {formatCurrency(item.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Todas as Categorias de Gastos</h3>
          <div className="space-y-2">
            {gastosData.map((item) => (
              <div
                key={item.categoria}
                className="flex items-center justify-between border-b pb-2 last:border-0"
              >
                <span className="text-sm">{item.categoria}</span>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatCurrency(item.total)}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantidade} transações
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Todas as Fontes de Entrada</h3>
          <div className="space-y-2">
            {entradasData.map((item) => (
              <div
                key={item.categoria}
                className="flex items-center justify-between border-b pb-2 last:border-0"
              >
                <span className="text-sm">{item.categoria}</span>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">
                    {formatCurrency(item.total)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantidade} transações
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

