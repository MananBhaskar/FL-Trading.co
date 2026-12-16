'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AppProvider, useApp } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Toast } from '@/components/Toast';
import { NavigationProgressBar } from '@/components/NavigationProgressBar';
import { PageTransition } from '@/components/PageTransition';
import { GoogleTranslateBootstrap } from '@/components/LanguageSelector';

function ThemeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isLoggedIn, accountStatus } = useApp();
  const hideHeaderFooter = pathname === '/login' || pathname === '/register';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAlertTheme = mounted && isLoggedIn && accountStatus !== 'ACTIVE';

  return (
    <div
      id="root"
      data-account-theme={isAlertTheme ? 'alert-red' : 'normal'}
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isAlertTheme
          ? 'theme-alert-red bg-rose-50/40 text-slate-900 selection:bg-rose-600 selection:text-white'
          : 'bg-[#f8fafc] text-slate-900 selection:bg-[#14b8a6] selection:text-white'
      }`}
    >
      <NavigationProgressBar />
      {!hideHeaderFooter && <Navbar />}
      <main className="flex-1 flex flex-col">
        <PageTransition>{children}</PageTransition>
      </main>
      {!hideHeaderFooter && <Footer />}
      <Toast />
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <GoogleTranslateBootstrap />
      <ThemeShell>{children}</ThemeShell>
    </AppProvider>
  );
}
