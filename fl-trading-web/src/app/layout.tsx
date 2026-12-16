import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'SS Healthcare • Skyfee™ Anion Sanitary Pads | 5×5 Matrix Plan',
  description:
    'SS Healthcare Official Business Opportunity Plan. Zero-Fee Fresher Onboarding Model, 5x5 Matrix Duplication, 8 Leadership Ranks, Lifetime Rewards, and Skyfee™ Anion Sanitary Pads.',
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
