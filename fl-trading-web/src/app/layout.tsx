import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'FL Trading.co • Future Live Trading',
  description:
    'FL Trading.co (Future Live Trading) — Official digital commerce and partner network platform for quality products, seamless orders, and weekly rewards.',
  icons: {
    icon: '/flt-logo.jpg',
  },
  openGraph: {
    title: 'FL Trading.co • Future Live Trading',
    description:
      'FL Trading.co (Future Live Trading) — Official digital commerce and partner network platform for quality products, seamless orders, and weekly rewards.',
    images: ['/flt-logo.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/flt-logo.jpg'],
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
