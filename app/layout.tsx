'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { LayoutDashboard, TrendingUp, History, BarChart3, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeProvider } from './providers';
import { MobileMenu } from '@/components/MobileMenu';
import { ThemeToggle } from '@/components/ThemeToggle';

const inter = Inter({ subsets: ['latin'] });

const navigation = [
  { name: 'Visão Geral', href: '/', icon: LayoutDashboard },
  { name: 'Análise', href: '/analise', icon: TrendingUp },
  { name: 'Parcelas', href: '/parcelas', icon: CreditCard },
  { name: 'Histórico', href: '/historico', icon: History },
  { name: 'Comparativo', href: '/comparativo', icon: BarChart3 },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <title>Finanças Fernandes - Dashboard</title>
        <meta name="description" content="Acompanhe suas finanças pessoais de forma profissional" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            {/* Mobile Menu */}
            <MobileMenu />

            {/* Desktop Sidebar */}
            <div className="fixed inset-y-0 left-0 z-50 hidden w-64 border-r bg-white/80 backdrop-blur-xl shadow-xl dark:bg-slate-900/80 dark:border-slate-800 lg:block">
              <div className="flex h-full flex-col">
                {/* Logo */}
                <div className="flex h-16 items-center justify-between border-b px-4 dark:border-slate-800">
                  <Link href="/" className="flex items-center gap-3 transition-transform hover:scale-105">
                    <div className="rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 p-2 shadow-lg">
                      <span className="text-xl">💰</span>
                    </div>
                    <div>
                      <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">
                        Finanças Fernandes
                      </h1>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Dashboard</p>
                    </div>
                  </Link>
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

            {/* Main Content */}
            <div className="pt-14 lg:pl-64 lg:pt-0">
              <main className="min-h-screen p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}