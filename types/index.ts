export enum TransactionType {
  GASTO = 'GASTO',
  ENTRADA = 'ENTRADA',
}

export interface Transaction {
  id: string;
  tipo: TransactionType;
  forma_pagamento?: string;
  categoria: string;
  valor: number;
  parcelas?: number;
  parcela_atual?: number;
  descricao?: string;
  usuario: string;
  data: string;
  mes_referencia: string;
  created_at: string;
}

export interface MonthlyBalance {
  mes: string;
  totalEntradas: number;
  totalGastos: number;
  saldo: number;
  transacoes: Transaction[];
}

export interface CategoryData {
  categoria: string;
  total: number;
  quantidade: number;
  percentual: number;
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
}

export interface MonthlyComparison {
  mes: string;
  entradas: number;
  gastos: number;
  saldo: number;
}

