'use client';

import { useEffect, useState } from 'react';
import { MonthSelector } from '@/components/MonthSelector';
import { ParcelasTimeline } from '@/components/ParcelasTimeline';
import { getTransactions } from '@/lib/api';
import {
  getParcelasInfo,
  getParcelasProjecao,
  getTotalComprometido,
  getParcelasPorCategoria,
  ParcelaInfo,
  ParcelaProjecao,
} from '@/lib/parcelas';
import { getCurrentMonth, formatCurrency } from '@/lib/utils';
import { CreditCard, TrendingUp, Calendar, PieChart } from 'lucide-react';

export default function ParcelasPage() {
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [parcelas, setParcelas] = useState<ParcelaInfo[]>([]);
  const [projecoes, setProjecoes] = useState<ParcelaProjecao[]>([]);
  const [totalComprometido, setTotalComprometido] = useState(0);
  const [porCategoria, setPorCategoria] = useState<Record<string, ParcelaInfo[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      const transactions = await getTransactions(currentMonth);
      
      const parcelasData = getParcelasInfo(transactions);
      const projecoesData = getParcelasProjecao(transactions, 6);
      const totalData = getTotalComprometido(transactions);
      const porCategoriaData = getParcelasPorCategoria(transactions);

      setParcelas(parcelasData);
      setProjecoes(projecoesData);
      setTotalComprometido(totalData);
      setPorCategoria(porCategoriaData);
    } catch (error) {
      console.error('Erro ao carregar parcelas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando parcelas...</p>
        </div>
      </div>
    );
  }

  const parcelasAtivas = parcelas.filter(p => p.parcelaAtual <= p.totalParcelas);
  const totalParcelas = parcelasAtivas.length;
  const valorMedioParc = totalParcelas > 0 
    ? parcelasAtivas.reduce((sum, p) => sum + p.valor, 0) / totalParcelas 
    : 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header com gradiente */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 rounded-2xl blur-3xl" />
        <div className="relative bg-gradient-to-r from-white/80 to-slate-50/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">
            Gestão de Parcelas
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            Acompanhe seus compromissos parcelados e projeções futuras
          </p>
        </div>
      </div>

      {/* Month Selector */}
      <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Parcelas Ativas
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">{totalParcelas}</p>
            </div>
            <div className="flex-shrink-0 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 p-3 sm:p-4 shadow-lg transform transition-transform duration-300 group-hover:scale-110">
              <CreditCard className="h-6 w-6 sm:h-7 sm:w-7 text-white drop-shadow-md" />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-orange-100 dark:border-orange-900/30 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Comprometido
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(totalComprometido)}
              </p>
            </div>
            <div className="flex-shrink-0 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 p-3 sm:p-4 shadow-lg transform transition-transform duration-300 group-hover:scale-110">
              <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7 text-white drop-shadow-md" />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-teal-100 dark:border-teal-900/30 bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-emerald-950/20 p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Próximo Mês
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(projecoes[0]?.totalCompromisso || 0)}
              </p>
            </div>
            <div className="flex-shrink-0 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-500 p-3 sm:p-4 shadow-lg transform transition-transform duration-300 group-hover:scale-110">
              <Calendar className="h-6 w-6 sm:h-7 sm:w-7 text-white drop-shadow-md" />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-purple-100 dark:border-purple-900/30 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 p-5 sm:p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Valor Médio
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(valorMedioParc)}
              </p>
            </div>
            <div className="flex-shrink-0 rounded-2xl bg-gradient-to-br from-purple-400 to-indigo-500 p-3 sm:p-4 shadow-lg transform transition-transform duration-300 group-hover:scale-110">
              <PieChart className="h-6 w-6 sm:h-7 sm:w-7 text-white drop-shadow-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Timeline e Detalhes */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <ParcelasTimeline projecoes={projecoes} />

        {/* Parcelas por Categoria */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">Parcelas por Categoria</h3>
          {Object.keys(porCategoria).length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma parcela encontrada</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(porCategoria).map(([categoria, parcelasCategoria]) => {
                const totalCategoria = parcelasCategoria.reduce(
                  (sum, p) => sum + (p.valor * (p.totalParcelas - p.parcelaAtual + 1)), 
                  0
                );
                return (
                  <div
                    key={categoria}
                    className="rounded-lg border bg-gradient-to-r from-slate-50 to-white p-4 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{categoria}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {parcelasCategoria.length} parcelamento{parcelasCategoria.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 dark:text-gray-100">
                          {formatCurrency(totalCategoria)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">restante</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Todas as Parcelas */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm">
        <h3 className="mb-4 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">Todas as Parcelas Ativas</h3>
        {parcelasAtivas.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma parcela ativa no momento</p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden">
                <table className="min-w-full w-full">
              <thead>
                <tr className="border-b text-left text-xs sm:text-sm font-medium text-muted-foreground">
                  <th className="pb-3 pl-4 sm:pl-0">Categoria</th>
                  <th className="pb-3 hidden sm:table-cell">Forma</th>
                  <th className="pb-3 text-center hidden md:table-cell">Progresso</th>
                  <th className="pb-3 text-right">Valor</th>
                  <th className="pb-3 text-right pr-4 sm:pr-0">Restante</th>
                </tr>
              </thead>
              <tbody>
                {parcelasAtivas.map((parcela, index) => {
                  const restante = parcela.valor * (parcela.totalParcelas - parcela.parcelaAtual + 1);
                  const progresso = (parcela.parcelaAtual / parcela.totalParcelas) * 100;
                  
                  return (
                    <tr
                      key={`${parcela.id}-${index}`}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3 pl-4 sm:pl-0">
                        <p className="text-xs sm:text-sm font-medium">{parcela.categoria}</p>
                        <p className="text-xs text-muted-foreground">
                          {parcela.parcelaAtual}/{parcela.totalParcelas}
                          <span className="hidden sm:inline"> • {parcela.usuario}</span>
                        </p>
                      </td>
                      <td className="py-3 text-xs sm:text-sm hidden sm:table-cell">
                        {parcela.forma_pagamento || '-'}
                      </td>
                      <td className="py-3 hidden md:table-cell">
                        <div className="space-y-1">
                          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full bg-blue-500 transition-all"
                              style={{ width: `${progresso}%` }}
                            />
                          </div>
                          <p className="text-center text-xs text-muted-foreground">
                            {progresso.toFixed(0)}%
                          </p>
                        </div>
                      </td>
                      <td className="py-3 text-right text-xs sm:text-sm font-medium">
                        {formatCurrency(parcela.valor)}
                      </td>
                      <td className="py-3 text-right text-xs sm:text-sm font-bold text-orange-600 dark:text-orange-400 pr-4 sm:pr-0">
                        {formatCurrency(restante)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

