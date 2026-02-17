'use client';

import { useState } from 'react';
import { Menu, X, LayoutDashboard, TrendingUp, History, BarChart3, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';

const navigation = [
  { name: 'Visão Geral', href: '/', icon: LayoutDashboard },
  { name: 'Análise', href: '/analise', icon: TrendingUp },
  { name: 'Parcelas', href: '/parcelas', icon: CreditCard },
  { name: 'Histórico', href: '/historico', icon: History },
  { name: 'Comparativo', href: '/comparativo', icon: BarChart3 },
];

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-50 flex h-14 items-center justify-between border-b bg-white/80 backdrop-blur-xl px-4 dark:bg-slate-900/80 dark:border-slate-800 lg:hidden">
        {/* Logo */}
        <Link 
          href="/" 
          onClick={closeMenu}
          className="flex items-center gap-2 transition-transform active:scale-95"
        >
          <div className="rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 p-1.5 shadow-md">
            <span className="text-lg">💰</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Finanças Fernandes
            </h1>
          </div>
        </Link>

        {/* Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={closeMenu}
          />

          {/* Sidebar */}
          <div className="fixed inset-y-0 right-0 z-50 w-64 border-l bg-white shadow-2xl dark:bg-slate-900 dark:border-slate-800 lg:hidden">
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="flex h-14 items-center justify-between border-b px-4 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Menu
                </h2>
                <button
                  onClick={closeMenu}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-1 p-4">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={closeMenu}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/30'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Theme Toggle */}
              <div className="border-t p-4 dark:border-slate-800">
                <ThemeToggle />
              </div>

              {/* Footer */}
              <div className="border-t p-4 dark:border-slate-800">
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  Bot WhatsApp Financeiro
                  <br />
                  <span className="font-semibold text-teal-600 dark:text-teal-400">v2.0.0</span>
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
