'use client';

import { Transaction, TransactionType } from '@/types';
import { Filter, X } from 'lucide-react';
import { useState, useMemo } from 'react';

interface TransactionFiltersProps {
  transactions: Transaction[];
  onFilterChange: (filtered: Transaction[]) => void;
}

interface Filters {
  tipo: string;
  categoria: string;
  formaPagamento: string;
  usuario: string;
}

export function TransactionFilters({ transactions, onFilterChange }: TransactionFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    tipo: '',
    categoria: '',
    formaPagamento: '',
    usuario: '',
  });

  // Extrai valores únicos para os dropdowns
  const uniqueValues = useMemo(() => {
    const categorias = [...new Set(transactions.map((t) => t.categoria))].sort();
    const formasPagamento = [
      ...new Set(
        transactions
          .map((t) => t.forma_pagamento)
          .filter((f) => f) // Remove null/undefined
      ),
    ].sort();
    const usuarios = [...new Set(transactions.map((t) => t.usuario))].sort();

    return { categorias, formasPagamento, usuarios };
  }, [transactions]);

  // Aplica os filtros
  const applyFilters = (newFilters: Filters) => {
    let filtered = [...transactions];

    if (newFilters.tipo) {
      filtered = filtered.filter((t) => t.tipo === newFilters.tipo);
    }

    if (newFilters.categoria) {
      filtered = filtered.filter((t) => t.categoria === newFilters.categoria);
    }

    if (newFilters.formaPagamento) {
      filtered = filtered.filter((t) => t.forma_pagamento === newFilters.formaPagamento);
    }

    if (newFilters.usuario) {
      filtered = filtered.filter((t) => t.usuario === newFilters.usuario);
    }

    onFilterChange(filtered);
  };

  const handleFilterChange = (key: keyof Filters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters: Filters = {
      tipo: '',
      categoria: '',
      formaPagamento: '',
      usuario: '',
    };
    setFilters(emptyFilters);
    applyFilters(emptyFilters);
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');
  const activeFilterCount = Object.values(filters).filter((v) => v !== '').length;

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm dark:border-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary"
        >
          <Filter className="h-4 w-4" />
          <span>Filtros Avançados</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-destructive"
          >
            <X className="h-3 w-3" />
            Limpar filtros
          </button>
        )}
      </div>

      {/* Filters Grid */}
      {showFilters && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Tipo */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Tipo</label>
            <select
              value={filters.tipo}
              onChange={(e) => handleFilterChange('tipo', e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700"
            >
              <option value="">Todos</option>
              <option value={TransactionType.ENTRADA}>Entrada</option>
              <option value={TransactionType.GASTO}>Gasto</option>
            </select>
          </div>

          {/* Categoria */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Categoria</label>
            <select
              value={filters.categoria}
              onChange={(e) => handleFilterChange('categoria', e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700"
            >
              <option value="">Todas</option>
              {uniqueValues.categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Forma de Pagamento */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Forma de Pagamento
            </label>
            <select
              value={filters.formaPagamento}
              onChange={(e) => handleFilterChange('formaPagamento', e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700"
            >
              <option value="">Todas</option>
              {uniqueValues.formasPagamento.map((forma) => (
                <option key={forma} value={forma}>
                  {forma}
                </option>
              ))}
            </select>
          </div>

          {/* Usuário */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Usuário</label>
            <select
              value={filters.usuario}
              onChange={(e) => handleFilterChange('usuario', e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-700"
            >
              <option value="">Todos</option>
              {uniqueValues.usuarios.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap gap-2">
          {filters.tipo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Tipo: {filters.tipo}
              <button
                onClick={() => handleFilterChange('tipo', '')}
                className="ml-1 hover:text-primary/70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.categoria && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Categoria: {filters.categoria}
              <button
                onClick={() => handleFilterChange('categoria', '')}
                className="ml-1 hover:text-primary/70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.formaPagamento && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Forma: {filters.formaPagamento}
              <button
                onClick={() => handleFilterChange('formaPagamento', '')}
                className="ml-1 hover:text-primary/70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.usuario && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Usuário: {filters.usuario}
              <button
                onClick={() => handleFilterChange('usuario', '')}
                className="ml-1 hover:text-primary/70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

