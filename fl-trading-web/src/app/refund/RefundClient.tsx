'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';
import { COMPANY_INFO } from '@/data/planData';
import { LegalPageShell } from '@/components/LegalPageShell';
import { useApp } from '@/context/AppContext';

const RefundPage = () => {
  const { companyInfo } = useApp();
  const supportEmail = companyInfo.supportEmail || COMPANY_INFO.supportEmail;

  return (
    <LegalPageShell
      activePage="refund"
      badgeIcon={<RotateCcw className="w-4 h-4 text-[#38bdf8]" />}
      badgeText="30-Day Consumer Protection & Buyback Guarantee"
      title="Refund & Return Policy"
      subtitle="Our fair, transparent return, cancellation, and buyback policy for Skyfee™ sanitary products and starter kits."
      ctaTitle="Need help with a return or refund?"
      ctaDescription={`Call our dedicated support desk or write to ${supportEmail}.`}
      ctaButtonLabel="Contact Support"
      ctaHref="/contact"
    >
      {/* Section 1 */}
      <section className="space-y-3 pb-7">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            1
          </span>
          30-Day Cooling-Off Period (New Associates)
        </h2>
        <p>
          Under the Consumer Protection (Direct Selling) Rules, 2021, every newly registered associate who purchases the <strong>₹1,500 Skyfee™ Starter Kit</strong> is entitled to a <strong>30-day cooling-off window</strong> from the date of physical delivery.
        </p>
        <p>
          If you decide not to proceed with the business opportunity, you may return the package for a full refund of the product purchase price, provided the inner sterile sanitary pad packages remain sealed, untampered, and in merchantable condition.
        </p>
      </section>

      {/* Section 2 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            2
          </span>
          Damaged, Defective or Transit-Impacted Packages
        </h2>
        <p>
          We take extreme care in multi-layer corrugated packaging. However, if your shipment arrives with broken seals or courier water damage:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-slate-600">
          <li>Notify our logistics support desk within <strong>48 hours</strong> of courier delivery.</li>
          <li>Send a photograph of the outer courier label and damaged contents to <strong className="text-slate-900">{supportEmail}</strong>.</li>
          <li>Upon verification, a free replacement consignment will be dispatched immediately at zero extra cost to you.</li>
        </ul>
      </section>

      {/* Section 3 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            3
          </span>
          Distributor Buyback Policy
        </h2>
        <p>
          Active associates who resign or discontinue their direct selling business can request a buyback for currently held, unsold inventory purchased within the preceding 30 days. Returned items must have an expiration date exceeding 12 months, with unblemished original packaging.
        </p>
      </section>

      {/* Section 4 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            4
          </span>
          Refund Processing Timeline
        </h2>
        <p>
          Approved refunds are credited directly back to the original payment source (UPI, Net Banking, or registered bank account) within <strong>5 to 7 working days</strong> following inspection at our central warehouse.
        </p>
      </section>
    </LegalPageShell>
  );
};

export default RefundPage;
