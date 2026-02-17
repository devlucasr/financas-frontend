'use client';

import { useEffect, useState } from 'react';
import { MonthSelector } from '@/components/MonthSelector';
import { TransactionsTable } from '@/components/TransactionsTable';
import { TransactionFilters } from '@/components/TransactionFilters';
import { getTransactions } from '@/lib/api';
import { getCurrentMonth, formatCurrency } from '@/lib/utils';
import { Transaction, TransactionType } from '@/types';
import { Download } from 'lucide-react';

export default function HistoricoPage() {
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getTransactions(currentMonth);
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filtered: Transaction[]) => {
    setFilteredTransactions(filtered);
  };

  const handleExport = () => {
    if (filteredTransactions.length === 0) return;

    const csv = [
      ['Data', 'Tipo', 'Categoria', 'Forma', 'Valor', 'Usuário'].join(','),
      ...filteredTransactions.map((t) =>
        [
          new Date(t.data).toLocaleDateString('pt-BR'),
          t.tipo,
          t.categoria,
          t.forma_pagamento || '',
          t.valor,
          t.usuario,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transacoes-${currentMonth}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando histórico...</p>
        </div>
      </div>
    );
  }

  const totalEntradas = filteredTransactions
    .filter((t) => t.tipo === TransactionType.ENTRADA)
    .reduce((sum, t) => sum + t.valor, 0);

  const totalGastos = filteredTransactions
    .filter((t) => t.tipo === TransactionType.GASTO)
    .reduce((sum, t) => sum + t.valor, 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header com gradiente */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-teal-500/5 to-emerald-500/5 rounded-2xl blur-3xl" />
        <div className="relative bg-gradient-to-r from-white/80 to-slate-50/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">
                Histórico Completo
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                Todas as transações do período selecionado
              </p>
            </div>
            <button
              onClick={handleExport}
              disabled={filteredTransactions.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/30 transition-all hover:shadow-xl hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              <Download className="h-4 w-4" />
              Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />

      {/* Stats Cards */}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900 dark:to-slate-800/50 p-5 shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total de Transações</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">{filteredTransactions.length}</p>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Entradas</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(totalEntradas)}
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-rose-100 dark:border-rose-900/30 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Gastos</p>
          <p className="relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(totalGastos)}
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 p-5 shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <p className="relative text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Saldo</p>
          <p
            className={`relative mt-2 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100`}
          >
            {formatCurrency(totalEntradas - totalGastos)}
          </p>
        </div>
      </div>

      {/* Advanced Filters */}
      <TransactionFilters
        transactions={transactions}
        onFilterChange={handleFilterChange}
      />

      {/* Transactions Table */}
      <TransactionsTable
        transactions={filteredTransactions}
        title={`${filteredTransactions.length} Transações`}
      />
    </div>
  );
}
