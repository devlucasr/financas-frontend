import { Transaction, TransactionType } from '@/types';

export interface ParcelaInfo {
  id: string;
  categoria: string;
  valor: number;
  parcelaAtual: number;
  totalParcelas: number;
  valorTotal: number;
  dataOriginal: string;
  usuario: string;
  forma_pagamento?: string;
}

export interface ParcelaProjecao {
  mes: string;
  parcelas: ParcelaInfo[];
  totalCompromisso: number;
}

/**
 * Agrupa transações parceladas por ID base (remove o sufixo da parcela)
 */
export function getParcelasInfo(transactions: Transaction[]): ParcelaInfo[] {
  const parcelasMap = new Map<string, ParcelaInfo>();

  transactions
    .filter(t => t.tipo === TransactionType.GASTO && t.parcelas && t.parcelas > 1)
    .forEach(t => {
      // Remove o sufixo da parcela do ID para agrupar
      const baseId = t.id?.replace(/_parcela_\d+$/, '') || t.id || '';
      
      if (!parcelasMap.has(baseId)) {
        parcelasMap.set(baseId, {
          id: baseId,
          categoria: t.categoria,
          valor: t.valor,
          parcelaAtual: t.parcela_atual || 1,
          totalParcelas: t.parcelas || 1,
          valorTotal: t.valor * (t.parcelas || 1),
          dataOriginal: t.data,
          usuario: t.usuario,
          forma_pagamento: t.forma_pagamento,
        });
      }
    });

  return Array.from(parcelasMap.values()).sort((a, b) => 
    new Date(a.dataOriginal).getTime() - new Date(b.dataOriginal).getTime()
  );
}

/**
 * Calcula projeção de parcelas futuras
 */
export function getParcelasProjecao(transactions: Transaction[], mesesFuturos: number = 6): ParcelaProjecao[] {
  const parcelas = getParcelasInfo(transactions);
  const projecoes: ParcelaProjecao[] = [];
  
  const hoje = new Date();
  
  for (let i = 0; i < mesesFuturos; i++) {
    const mesProjecao = new Date(hoje.getFullYear(), hoje.getMonth() + i + 1, 1);
    const mesReferencia = mesProjecao.toISOString().slice(0, 7);
    
    const parcelasDoMes: ParcelaInfo[] = [];
    
    parcelas.forEach(parcela => {
      const dataOriginal = new Date(parcela.dataOriginal);
      const mesesDesdeOriginal = (mesProjecao.getFullYear() - dataOriginal.getFullYear()) * 12 
        + (mesProjecao.getMonth() - dataOriginal.getMonth());
      
      const parcelaAtualProjetada = parcela.parcelaAtual + mesesDesdeOriginal;
      
      // Se a parcela projetada ainda está dentro do total
      if (parcelaAtualProjetada > 0 && parcelaAtualProjetada <= parcela.totalParcelas) {
        parcelasDoMes.push({
          ...parcela,
          parcelaAtual: parcelaAtualProjetada,
        });
      }
    });
    
    if (parcelasDoMes.length > 0) {
      projecoes.push({
        mes: mesReferencia,
        parcelas: parcelasDoMes,
        totalCompromisso: parcelasDoMes.reduce((sum, p) => sum + p.valor, 0),
      });
    }
  }
  
  return projecoes;
}

/**
 * Retorna parcelas que vencem no próximo mês
 */
export function getProximasParcelas(transactions: Transaction[]): ParcelaInfo[] {
  const projecoes = getParcelasProjecao(transactions, 1);
  return projecoes[0]?.parcelas || [];
}

/**
 * Calcula total comprometido em parcelas futuras
 */
export function getTotalComprometido(transactions: Transaction[]): number {
  const parcelas = getParcelasInfo(transactions);
  
  return parcelas.reduce((total, parcela) => {
    const parcelasRestantes = parcela.totalParcelas - parcela.parcelaAtual + 1;
    return total + (parcela.valor * parcelasRestantes);
  }, 0);
}

/**
 * Agrupa parcelas por categoria
 */
export function getParcelasPorCategoria(transactions: Transaction[]): Record<string, ParcelaInfo[]> {
  const parcelas = getParcelasInfo(transactions);
  
  return parcelas.reduce((acc, parcela) => {
    if (!acc[parcela.categoria]) {
      acc[parcela.categoria] = [];
    }
    acc[parcela.categoria].push(parcela);
    return acc;
  }, {} as Record<string, ParcelaInfo[]>);
}

