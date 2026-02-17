'use client';

import { ParcelaProjecao } from '@/lib/parcelas';
import { formatCurrency, formatMonth } from '@/lib/utils';
import { CreditCard, Calendar } from 'lucide-react';

interface ParcelasTimelineProps {
  projecoes: ParcelaProjecao[];
}

export function ParcelasTimeline({ projecoes }: ParcelasTimelineProps) {
  if (projecoes.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-6 text-center dark:border-gray-800">
        <p className="text-sm text-muted-foreground">Nenhuma parcela futura encontrada</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="mb-3 sm:mb-4 flex items-center gap-2">
        <div className="rounded-lg bg-gradient-to-br from-blue-400 to-cyan-500 p-2 shadow-sm">
          <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">Projeção de Parcelas</h3>
      </div>

      <div className="space-y-4">
        {projecoes.map((projecao, index) => (
            <div
              key={projecao.mes}
              className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-50 to-white p-3 sm:p-4 dark:from-slate-900 dark:to-slate-800 shadow-sm"
            >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {formatMonth(projecao.mes)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {projecao.parcelas.length} parcela{projecao.parcelas.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {formatCurrency(projecao.totalCompromisso)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">comprometido</p>
              </div>
            </div>

            <div className="space-y-2">
              {projecao.parcelas.map((parcela, idx) => (
                <div
                  key={`${parcela.id}-${idx}`}
                  className="flex items-center justify-between rounded border-l-2 border-l-blue-500 bg-white/50 px-2 sm:px-3 py-2 dark:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <CreditCard className="h-4 w-4 text-blue-500 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {parcela.categoria}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {parcela.parcelaAtual}/{parcela.totalParcelas}
                        <span className="hidden sm:inline"> • {parcela.forma_pagamento || 'N/A'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(parcela.valor)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                      {formatCurrency(parcela.valorTotal)} total
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

