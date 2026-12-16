import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'FL Trading.co • Future Live Trading | 5×5 Matrix Plan',
  description:
    'FL Trading.co Official Business Opportunity Plan. Zero-Fee Fresher Onboarding Model, 5x5 Matrix Duplication, 8 Leadership Ranks, and Lifetime Rewards.',
  icons: {
    icon: '/skyfee-product.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="scroll-smooth">
      <body className="bg-[#f8fafc] text-slate-900 font-['Plus_Jakarta_Sans',sans-serif]" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
