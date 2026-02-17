'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/app/providers';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
      title={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
    >
      {theme === 'light' ? (
        <>
          <Moon className="h-5 w-5" />
          <span className="hidden sm:inline">Escuro</span>
        </>
      ) : (
        <>
          <Sun className="h-5 w-5" />
          <span className="hidden sm:inline">Claro</span>
        </>
      )}
    </button>
  );
}

