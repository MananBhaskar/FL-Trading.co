'use client';

import React from 'react';
import { Scale } from 'lucide-react';
import { COMPANY_INFO } from '@/data/planData';
import { LegalPageShell } from '@/components/LegalPageShell';
import { useApp } from '@/context/AppContext';

const TermsPage = () => {
  const { companyInfo } = useApp();
  const brandName = companyInfo.name || COMPANY_INFO.name;
  const supportEmail = companyInfo.supportEmail || COMPANY_INFO.supportEmail;

  return (
    <LegalPageShell
      activePage="terms"
      badgeIcon={<Scale className="w-4 h-4 text-[#38bdf8]" />}
      badgeText="Consumer Protection (Direct Selling) Rules, 2021"
      title="Terms & Conditions"
      subtitle={`Official Direct Selling Associate Agreement and operating guidelines for ${brandName} & Skyfee™.`}
      ctaTitle="Questions about our Terms?"
      ctaDescription="Our compliance desk is available Monday to Saturday (10:00 AM – 6:30 PM)."
      ctaButtonLabel="Contact Grievance Desk"
      ctaHref="/contact"
    >
      {/* Section 1 */}
      <section className="space-y-3 pb-7">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            1
          </span>
          Associate Status & Registration
        </h2>
        <p>
          Registration as an Associate with {brandName} is 100% free with <strong>₹0 joining fee</strong>, zero administration surcharges, and zero mandatory annual renewal fees. By enrolling, you become an Independent Direct Selling Associate and not an employee, agent, or partner of the company.
        </p>
        <p>
          All associates must be at least 18 years of age, legally capable of entering contracts under the Indian Contract Act, 1872, and hold valid identity and tax credentials (Aadhaar & PAN).
        </p>
      </section>

      {/* Section 2 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            2
          </span>
          Product Activation &amp; Repurchase Business Volume (BV)
        </h2>
        <p>
          ID activation requires ordering the official <strong>Skyfee™ Starter Kit (₹1,500 MRP)</strong> which contains 4 full retail packs of 20 XL Sanitary Pads with wings (80 total pads) to permanently activate your ID. Business Volume (BV) points are earned only on monthly product repurchases.
        </p>
        <p>
          Kit activation instantly qualifies your Associate ID for generation income across the 5×5 matrix. No associate is required or pressured to hold excess inventory beyond their personal consumption or immediate retail capability.
        </p>
      </section>

      {/* Section 3 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            3
          </span>
          Commission Calculation & Settlement Schedule
        </h2>
        <p>
          System closings occur automatically <strong>every Sunday at 12:00 AM (Midnight)</strong>. Associates may submit withdrawal requests through the portal for admin-approved payouts settled directly to verified bank accounts via NEFT, IMPS, or UPI.
        </p>
        <p>
          TDS (Tax Deducted at Source) is deducted as per prevailing Indian Income Tax Department guidelines (5% for PAN-verified accounts). Balances below ₹1,000 automatically carry forward to subsequent weekly cycles.
        </p>
      </section>

      {/* Section 4 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            4
          </span>
          Code of Ethics & Non-Disparagement
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-600">
          <li>Associates must not make unauthorized medical, therapeutic, or curative claims regarding Skyfee™ sanitary products.</li>
          <li>Associates must never guarantee fixed income, return on investment, or speculative profits to prospective recruits.</li>
          <li>Spamming, misleading social media recruitment advertisements, and predatory recruitment tactics are strictly prohibited and will result in immediate ID termination.</li>
        </ul>
      </section>

      {/* Section 5 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            5
          </span>
          Governing Law & Grievance Redressal
        </h2>
        <p>
          This agreement is governed by the laws of India. Any unresolved dispute is subject to the exclusive jurisdiction of the competent courts in Delhi NCR. For grievances, associates may contact our dedicated officer at <strong className="text-slate-900">{supportEmail}</strong>.
        </p>
      </section>
    </LegalPageShell>
  );
};

export default TermsPage;
