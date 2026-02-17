'use client';

import { Transaction, TransactionType } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

interface TransactionsTableProps {
  transactions: Transaction[];
  title: string;
}

export function TransactionsTable({ transactions, title }: TransactionsTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-4 sm:p-6 dark:border-gray-800">
        <h3 className="mb-4 text-base sm:text-lg font-semibold">{title}</h3>
        <p className="text-center text-sm text-muted-foreground">
          Nenhuma transação encontrada
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card p-4 sm:p-6 shadow-sm dark:border-gray-800">
      <h3 className="mb-4 text-base sm:text-lg font-semibold">{title}</h3>
      <div className="overflow-x-auto -mx-4 sm:mx-0 scrollbar-thin">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b dark:border-gray-800 text-left text-xs sm:text-sm font-medium text-muted-foreground">
              <th className="pb-3 pl-4 sm:pl-0">Data</th>
              <th className="pb-3 hidden sm:table-cell">Tipo</th>
              <th className="pb-3">Categoria</th>
              <th className="pb-3 hidden md:table-cell">Forma</th>
              <th className="pb-3 hidden lg:table-cell">Usuário</th>
              <th className="pb-3 pr-4 sm:pr-0 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="border-b dark:border-gray-800 last:border-0 hover:bg-muted/50 dark:hover:bg-gray-800/50"
              >
                <td className="py-3 pl-4 sm:pl-0 text-xs sm:text-sm">{formatDate(transaction.data)}</td>
                <td className="py-3 hidden sm:table-cell">
                  <div className="flex items-center gap-2">
                    {transaction.tipo === TransactionType.ENTRADA ? (
                      <ArrowUpCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <ArrowDownCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    )}
                    <span className="text-xs sm:text-sm">{transaction.tipo}</span>
                  </div>
                </td>
                <td className="py-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    {transaction.categoria}
                    {transaction.parcelas && (
                      <span className="inline-flex items-center rounded-full bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 text-xs font-medium text-orange-700 dark:text-orange-400">
                        💳 {transaction.parcela_atual}/{transaction.parcelas}
                      </span>
                    )}
                  </div>
                  <span className="sm:hidden ml-2">
                    {transaction.tipo === TransactionType.ENTRADA ? (
                      <ArrowUpCircle className="inline h-3 w-3 text-green-600" />
                    ) : (
                      <ArrowDownCircle className="inline h-3 w-3 text-red-600" />
                    )}
                  </span>
                </td>
                <td className="py-3 text-xs sm:text-sm hidden md:table-cell">
                  {transaction.forma_pagamento || '-'}
                </td>
                <td className="py-3 text-xs sm:text-sm hidden lg:table-cell">{transaction.usuario}</td>
                <td
                  className={`py-3 pr-4 sm:pr-0 text-right text-xs sm:text-sm font-medium ${
                    transaction.tipo === TransactionType.ENTRADA
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {formatCurrency(transaction.valor)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
