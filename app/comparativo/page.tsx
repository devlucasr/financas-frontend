'use client';

import { useEffect, useState } from 'react';
import { MonthlyComparisonChart } from '@/components/MonthlyComparisonChart';
import { AreaComparisonChart } from '@/components/AreaComparisonChart';
import { FinancialHealthScore } from '@/components/FinancialHealthScore';
import { TrendAnalysisCards } from '@/components/TrendAnalysisCards';
import { CategoryTrendsComparison } from '@/components/CategoryTrendsComparison';
import { ComparativeInsights } from '@/components/ComparativeInsights';
import { getMonthlyComparison } from '@/lib/api';
import { getPreviousMonths, formatMonth, formatCurrency } from '@/lib/utils';
import { MonthlyComparison } from '@/types';
import { TrendingUp, TrendingDown, BarChart3, LineChart, Eye, EyeOff } from 'lucide-react';

export default function ComparativoPage() {
  const [comparison, setComparison] = useState<MonthlyComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthsCount, setMonthsCount] = useState(6);
  const [showAdvancedMetrics, setShowAdvancedMetrics] = useState(true);
  const [chartType, setChartType] = useState<'bar' | 'area'>('area');

  useEffect(() => {
    loadData();
  }, [monthsCount]);

  const loadData = async () => {
    setLoading(true);
    try {
      const months = getPreviousMonths(monthsCount);
      const data = await getMonthlyComparison(months);
      setComparison(data.reverse()); // Mais antigo para mais recente
    } catch (error) {
      console.error('Erro ao carregar comparação:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando comparativo...</p>
        </div>
      </div>
    );
  }

  const mediaEntradas =
    comparison.reduce((sum, m) => sum + m.entradas, 0) / comparison.length;
  const mediaGastos =
    comparison.reduce((sum, m) => sum + m.gastos, 0) / comparison.length;
  const mediaSaldo =
    comparison.reduce((sum, m) => sum + m.saldo, 0) / comparison.length;

  const mesAtual = comparison[comparison.length - 1];
  const mesAnterior = comparison[comparison.length - 2];

  const variacaoEntradas = mesAnterior
    ? ((mesAtual.entradas - mesAnterior.entradas) / mesAnterior.entradas) * 100
    : 0;

  const variacaoGastos = mesAnterior
    ? ((mesAtual.gastos - mesAnterior.gastos) / mesAnterior.gastos) * 100
    : 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header com gradiente */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 rounded-2xl blur-3xl" />
        <div className="relative bg-gradient-to-r from-white/80 to-slate-50/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">
                Comparativo Mensal
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                Análise de tendências e evolução financeira
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <select
                value={monthsCount}
                onChange={(e) => setMonthsCount(Number(e.target.value))}
                className="rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold shadow-sm transition-all hover:shadow-md focus:ring-2 focus:ring-indigo-500"
              >
                <option value={3}>3 meses</option>
                <option value={6}>6 meses</option>
                <option value={12}>12 meses</option>
              </select>

              <div className="flex rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
                <button
                  onClick={() => setChartType('area')}
                  className={`px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                    chartType === 'area'
                      ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                  title="Gráfico de Área"
                >
                  <LineChart className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={`px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                    chartType === 'bar'
                      ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                  title="Gráfico de Barras"
                >
                  <BarChart3 className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={() => setShowAdvancedMetrics(!showAdvancedMetrics)}
                className={`flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold shadow-sm transition-all ${
                  showAdvancedMetrics
                    ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {showAdvancedMetrics ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span className="hidden sm:inline">Análises</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span className="hidden sm:inline">Análises</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="group relative overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 p-6 shadow-sm transition-all duration-300 hover:shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Média de Entradas</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(mediaEntradas)}
          </p>
          {mesAnterior && (
            <div className="relative mt-3 flex items-center gap-2">
              {variacaoEntradas >= 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              )}
              <span
                className={`text-xs sm:text-sm font-semibold ${variacaoEntradas >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
              >
                {variacaoEntradas >= 0 ? '+' : ''}
                {variacaoEntradas.toFixed(1)}% vs mês anterior
              </span>
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-rose-100 dark:border-rose-900/30 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 p-6 shadow-sm transition-all duration-300 hover:shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Média de Gastos</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(mediaGastos)}
          </p>
          {mesAnterior && (
            <div className="relative mt-3 flex items-center gap-2">
              {variacaoGastos >= 0 ? (
                <TrendingUp className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              )}
              <span
                className={`text-xs sm:text-sm font-semibold ${variacaoGastos >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}
              >
                {variacaoGastos >= 0 ? '+' : ''}
                {variacaoGastos.toFixed(1)}% vs mês anterior
              </span>
            </div>
          )}
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 p-6 shadow-sm transition-all duration-300 hover:shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Saldo Médio</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(mediaSaldo)}
          </p>
          <p className="relative mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Período de {monthsCount} meses
          </p>
        </div>
      </div>

      {/* Financial Health Score */}
      {showAdvancedMetrics && comparison.length >= 3 && (
        <FinancialHealthScore comparison={comparison} />
      )}

      {/* Trend Analysis Cards */}
      {showAdvancedMetrics && comparison.length >= 2 && (
        <TrendAnalysisCards comparison={comparison} />
      )}

      {/* Chart */}
      {chartType === 'area' ? (
        <AreaComparisonChart
          data={comparison}
          title="Evolução Financeira"
        />
      ) : (
        <MonthlyComparisonChart
          data={comparison}
          title="Evolução Financeira"
        />
      )}

      {/* Category Trends Comparison */}
      {showAdvancedMetrics && comparison.length >= 2 && (
        <CategoryTrendsComparison months={comparison.map(c => c.mes)} />
      )}

      {/* Comparative Insights */}
      {showAdvancedMetrics && comparison.length >= 2 && (
        <ComparativeInsights comparison={comparison} />
      )}

      {/* Monthly Details */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Detalhes Mensais</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left text-sm font-medium text-muted-foreground">
                <th className="pb-3">Mês</th>
                <th className="pb-3 text-right">Entradas</th>
                <th className="pb-3 text-right">Gastos</th>
                <th className="pb-3 text-right">Saldo</th>
                <th className="pb-3 text-right">Taxa Economia</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((month) => {
                const taxaEconomia =
                  month.entradas > 0
                    ? ((month.saldo / month.entradas) * 100).toFixed(1)
                    : '0';

                return (
                  <tr
                    key={month.mes}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 text-sm font-medium">
                      {formatMonth(month.mes)}
                    </td>
                    <td className="py-3 text-right text-sm text-green-600">
                      {formatCurrency(month.entradas)}
                    </td>
                    <td className="py-3 text-right text-sm text-red-600">
                      {formatCurrency(month.gastos)}
                    </td>
                    <td
                      className={`py-3 text-right text-sm font-medium ${
                        month.saldo >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      {formatCurrency(month.saldo)}
                    </td>
                    <td className="py-3 text-right text-sm">{taxaEconomia}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
