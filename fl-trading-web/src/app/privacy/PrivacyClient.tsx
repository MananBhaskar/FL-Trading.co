'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { COMPANY_INFO } from '@/data/planData';
import { LegalPageShell } from '@/components/LegalPageShell';
import { useApp } from '@/context/AppContext';

const PrivacyPage = () => {
  const { companyInfo } = useApp();
  const brandName = companyInfo.name || COMPANY_INFO.name;
  const supportEmail = companyInfo.supportEmail || COMPANY_INFO.supportEmail;

  return (
    <LegalPageShell
      activePage="privacy"
      badgeIcon={<Lock className="w-4 h-4 text-[#38bdf8]" />}
      badgeText="256-Bit SSL Encrypted • ISO 27001 Data Security"
      title="Privacy Policy"
      subtitle={`How ${brandName} collects, protects, verifies, and manages your personal, identity, and KYC information.`}
      ctaTitle="Your Data Privacy is Protected"
      ctaDescription="Read our full associate agreement or reach out with any compliance inquiries."
      ctaButtonLabel="View Associate Terms"
      ctaHref="/terms"
    >
      {/* Section 1 */}
      <section className="space-y-3 pb-7">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            1
          </span>
          Information We Collect
        </h2>
        <p>
          When registering as an associate, ordering starter packages, or requesting commission withdrawals, we collect only necessary identifying information:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-slate-600">
          <li><strong>Personal Profile:</strong> Full name, mobile phone number, email address, gender, and shipping address.</li>
          <li><strong>KYC Verification Details:</strong> Permanent Account Number (PAN) and 12-digit Aadhaar Card number, along with document photo attachments.</li>
          <li><strong>Banking & Settlement Information:</strong> Bank account number, IFSC code, account holder name, and UPI ID for weekly payout processing.</li>
        </ul>
      </section>

      {/* Section 2 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            2
          </span>
          How We Use Your Information
        </h2>
        <p>Your information is strictly utilized for authorized business operations:</p>
        <ul className="list-disc pl-5 space-y-2 text-slate-600">
          <li>Setting up and authenticating your unique Associate ID in the 5×5 matrix hierarchy.</li>
          <li>Processing courier dispatch for Skyfee™ sanitary pad orders and starter kits.</li>
          <li>Complying with statutory TDS (Tax Deducted at Source) filings with the Income Tax Department of India.</li>
          <li>Sending critical transactional alerts regarding weekly Sunday closings and wallet settlements.</li>
        </ul>
      </section>

      {/* Section 3 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            3
          </span>
          Data Protection & 256-Bit SSL Security
        </h2>
        <p>
          We implement industry-grade technical and organizational safeguards. All web communication is encrypted using 256-bit Secure Socket Layer (SSL) certificates. KYC documents are stored in access-restricted, encrypted cloud storage complying with Indian data privacy standards.
        </p>
        <p>
          <strong>Zero Data Selling:</strong> {brandName} never sells, trades, leases, or monetizes associate personal or KYC data to third-party telemarketers or external advertising companies.
        </p>
      </section>

      {/* Section 4 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            4
          </span>
          Cookies & Session Storage
        </h2>
        <p>
          We use secure local storage and essential session cookies strictly to keep associates authenticated on the portal, manage your shopping cart, and maintain seamless navigation across pages without asking for repeated logins.
        </p>
      </section>

      {/* Section 5 */}
      <section className="space-y-3 py-7 last:pb-0">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-xl bg-[#0c4a6e] text-[#38bdf8] flex items-center justify-center text-xs shrink-0">
            5
          </span>
          Contacting the Data Protection Officer
        </h2>
        <p>
          If you have questions regarding your data, wish to update your KYC details, or request account closure, contact our Data Grievance Desk at <strong className="text-slate-900">{supportEmail}</strong>.
        </p>
      </section>
    </LegalPageShell>
  );
};

export default PrivacyPage;
