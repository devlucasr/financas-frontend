'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Wallet, CreditCard } from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { InsightsCard } from '@/components/InsightsCard';
import { TransactionsTable } from '@/components/TransactionsTable';
import { MonthSelector } from '@/components/MonthSelector';
import {
  getMonthlyBalance,
  getTransactions,
} from '@/lib/api';
import { getCurrentMonth, formatCurrency, getPreviousMonth } from '@/lib/utils';
import { MonthlyBalance, Transaction, TransactionType } from '@/types';
import { getProximasParcelas } from '@/lib/parcelas';

export default function HomePage() {
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [balance, setBalance] = useState<MonthlyBalance | null>(null);
  const [previousMonthTransactions, setPreviousMonthTransactions] = useState<Transaction[]>([]);
  const [proximasParcelas, setProximasParcelas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      const prevMonth = getPreviousMonth(currentMonth);
      
      const [balanceData, prevTransactions, currentTransactions] = await Promise.all([
        getMonthlyBalance(currentMonth),
        getTransactions(prevMonth),
        getTransactions(currentMonth),
      ]);

      setBalance(balanceData);
      setPreviousMonthTransactions(prevTransactions);
      
      const parcelas = getProximasParcelas(currentTransactions);
      setProximasParcelas(parcelas);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !balance) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const saldoTrend = balance.saldo >= 0 ? 'up' : 'down';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header com gradiente */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 via-blue-500/5 to-purple-500/5 rounded-2xl blur-3xl" />
        <div className="relative bg-gradient-to-r from-white/80 to-slate-50/80 dark:from-slate-900/80 dark:to-slate-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2">
            Visão Geral
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            Acompanhe suas finanças em tempo real
          </p>
        </div>
      </div>

      {/* Month Selector */}
      <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Entradas"
          value={formatCurrency(balance.totalEntradas)}
          description={`${balance.transacoes.filter((t) => t.tipo === TransactionType.ENTRADA).length} transações`}
          icon={TrendingUp}
          trend="up"
          variant="green"
        />
        <StatCard
          title="Gastos"
          value={formatCurrency(balance.totalGastos)}
          description={`${balance.transacoes.filter((t) => t.tipo === TransactionType.GASTO).length} transações`}
          icon={TrendingDown}
          trend="down"
          variant="red"
        />
        <StatCard
          title="Saldo"
          value={formatCurrency(balance.saldo)}
          description={
            balance.saldo >= 0 ? 'Finanças positivas' : 'Atenção aos gastos'
          }
          icon={Wallet}
          trend={saldoTrend}
          variant={balance.saldo >= 0 ? 'blue' : 'red'}
        />
        <StatCard
          title="Economia"
          value={`${balance.totalEntradas > 0 ? ((balance.saldo / balance.totalEntradas) * 100).toFixed(1) : '0'}%`}
          description="Taxa de poupança"
          icon={DollarSign}
          variant="purple"
        />
      </div>

      {/* Insights e Próximas Parcelas */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <InsightsCard 
          currentMonthTransactions={balance.transacoes}
          previousMonthTransactions={previousMonthTransactions}
        />
        
        {/* Próximas Parcelas */}
        <div className="group relative overflow-hidden rounded-2xl border border-orange-100 dark:border-orange-900/30 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50 dark:from-orange-950/20 dark:via-amber-950/20 dark:to-orange-950/20 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 p-2.5 shadow-md">
              <CreditCard className="h-5 w-5 text-white drop-shadow-sm" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Próximas Parcelas
            </h3>
          </div>
          
          {proximasParcelas.length === 0 ? (
            <div className="relative text-center py-8">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                ✓ Nenhuma parcela pendente para o próximo mês
              </p>
            </div>
          ) : (
            <div className="relative space-y-2.5">
              {proximasParcelas.slice(0, 5).map((parcela, idx) => (
                <div
                  key={idx}
                  className="group/item flex items-center justify-between rounded-xl bg-white/60 dark:bg-slate-800/60 p-3.5 backdrop-blur-sm border border-orange-200/50 dark:border-orange-800/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                >
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {parcela.categoria}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <span className="font-medium">{parcela.parcelaAtual}/{parcela.totalParcelas}</span>
                        <span>•</span>
                        <span>{parcela.forma_pagamento || 'N/A'}</span>
                      </span>
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                      {formatCurrency(parcela.valor)}
                    </p>
                  </div>
                </div>
              ))}
              {proximasParcelas.length > 5 && (
                <div className="pt-2 text-center">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-white/50 dark:bg-slate-800/50 rounded-lg py-2 px-3 inline-block">
                    + {proximasParcelas.length - 5} parcela(s) • Total: <span className="font-bold text-orange-600 dark:text-orange-400">{formatCurrency(proximasParcelas.reduce((sum, p) => sum + p.valor, 0))}</span>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <TransactionsTable
        transactions={balance.transacoes.slice(0, 10)}
        title="Últimas Transações"
      />
    </div>
  );
}
