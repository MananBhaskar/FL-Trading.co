import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SS Healthcare - Admin & Network Operations Portal",
  description: "Skyfee™ Official Enterprise Management: 5x5 Matrix MLM, Downline Genealogy, Order Fulfillment & Banking Settlements",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f8fafc] text-slate-900">
        {children}
      </body>
    </html>
  );
}
