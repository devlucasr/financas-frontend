import { supabase } from './supabase';
import { Transaction, TransactionType, MonthlyBalance, CategoryData, MonthlyComparison } from '@/types';

export async function getTransactions(mesReferencia?: string): Promise<Transaction[]> {
  try {
    let query = supabase.from('transactions').select('*').order('data', { ascending: false });

    if (mesReferencia) {
      query = query.eq('mes_referencia', mesReferencia);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar transações:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Erro inesperado:', error);
    return [];
  }
}

export async function getMonthlyBalance(mesReferencia: string): Promise<MonthlyBalance> {
  try {
    const transactions = await getTransactions(mesReferencia);

    const totalEntradas = transactions
      .filter((t) => t.tipo === TransactionType.ENTRADA)
      .reduce((sum, t) => sum + parseFloat(String(t.valor)), 0);

    const totalGastos = transactions
      .filter((t) => t.tipo === TransactionType.GASTO)
      .reduce((sum, t) => sum + parseFloat(String(t.valor)), 0);

    return {
      mes: mesReferencia,
      totalEntradas,
      totalGastos,
      saldo: totalEntradas - totalGastos,
      transacoes: transactions,
    };
  } catch (error) {
    console.error('Erro ao calcular saldo:', error);
    return {
      mes: mesReferencia,
      totalEntradas: 0,
      totalGastos: 0,
      saldo: 0,
      transacoes: [],
    };
  }
}

export async function getCategoriesData(
  mesReferencia: string,
  tipo: TransactionType
): Promise<CategoryData[]> {
  try {
    const transactions = await getTransactions(mesReferencia);
    const filtered = transactions.filter((t) => t.tipo === tipo);

    const categoriesMap = new Map<string, { total: number; quantidade: number }>();

    filtered.forEach((t) => {
      const categoria = t.categoria;
      const valor = parseFloat(String(t.valor));
      const existing = categoriesMap.get(categoria) || { total: 0, quantidade: 0 };

      categoriesMap.set(categoria, {
        total: existing.total + valor,
        quantidade: existing.quantidade + 1,
      });
    });

    const total = filtered.reduce((sum, t) => sum + parseFloat(String(t.valor)), 0);

    const result: CategoryData[] = Array.from(categoriesMap.entries())
      .map(([categoria, data]) => ({
        categoria,
        total: data.total,
        quantidade: data.quantidade,
        percentual: total > 0 ? (data.total / total) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);

    return result;
  } catch (error) {
    console.error('Erro ao buscar dados de categorias:', error);
    return [];
  }
}

export async function getMonthlyComparison(months: string[]): Promise<MonthlyComparison[]> {
  try {
    const comparisons: MonthlyComparison[] = [];

    for (const mes of months) {
      const balance = await getMonthlyBalance(mes);
      comparisons.push({
        mes,
        entradas: balance.totalEntradas,
        gastos: balance.totalGastos,
        saldo: balance.saldo,
      });
    }

    return comparisons;
  } catch (error) {
    console.error('Erro ao comparar meses:', error);
    return [];
  }
}

export async function getPaymentMethodsData(mesReferencia: string): Promise<CategoryData[]> {
  try {
    const transactions = await getTransactions(mesReferencia);
    const gastos = transactions.filter((t) => t.tipo === TransactionType.GASTO && t.forma_pagamento);

    const methodsMap = new Map<string, { total: number; quantidade: number }>();

    gastos.forEach((t) => {
      const metodo = t.forma_pagamento || 'Não especificado';
      const valor = parseFloat(String(t.valor));
      const existing = methodsMap.get(metodo) || { total: 0, quantidade: 0 };

      methodsMap.set(metodo, {
        total: existing.total + valor,
        quantidade: existing.quantidade + 1,
      });
    });

    const total = gastos.reduce((sum, t) => sum + parseFloat(String(t.valor)), 0);

    const result: CategoryData[] = Array.from(methodsMap.entries())
      .map(([categoria, data]) => ({
        categoria,
        total: data.total,
        quantidade: data.quantidade,
        percentual: total > 0 ? (data.total / total) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);

    return result;
  } catch (error) {
    console.error('Erro ao buscar formas de pagamento:', error);
    return [];
  }
}

/**
 * Retorna dados de evolução de categorias ao longo dos meses
 */
export async function getCategoryTrends(
  months: string[],
  tipo: TransactionType
): Promise<Array<{ mes: string; categorias: Record<string, number> }>> {
  try {
    const trends: Array<{ mes: string; categorias: Record<string, number> }> = [];

    for (const mes of months) {
      const categoriesData = await getCategoriesData(mes, tipo);
      const categorias: Record<string, number> = {};
      
      categoriesData.forEach(cat => {
        categorias[cat.categoria] = cat.total;
      });
      
      trends.push({ mes, categorias });
    }

    return trends;
  } catch (error) {
    console.error('Erro ao buscar tendências:', error);
    return [];
  }
}
