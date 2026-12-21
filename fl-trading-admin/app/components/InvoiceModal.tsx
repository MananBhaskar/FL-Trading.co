'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Order } from '../types';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

const FULL_COMPANY_NAME = 'Future Live Trading Company';
const DEFAULT_TAGLINE = 'Empowering Freshers • Elevating Hygiene';

const resolveInvoiceCompanyName = (rawName?: string): string => {
  const clean = String(rawName || '').trim();
  if (!clean || /^(fl\s*trading(\.co)?|flt|ss\s*healthcare.*)$/i.test(clean)) {
    return FULL_COMPANY_NAME;
  }
  return clean;
};

const resolveInvoiceTagline = (rawTagline?: string): string => {
  const clean = String(rawTagline || '').trim();
  if (!clean || /^your tagline here$/i.test(clean)) {
    return DEFAULT_TAGLINE;
  }
  return clean;
};

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { companyConfig } = useAdmin();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-invoice');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('printing-invoice');
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (order) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [order, onClose]);

  if (!order || !mounted) return null;

  const handlePrint = () => {
    document.body.classList.add('printing-invoice');
    requestAnimationFrame(() => {
      window.print();
    });
  };

  const items = Array.isArray(order.items) ? order.items : [];
  const totalAmount = Number(order.amount ?? 0) || 0;
  const companyFullName = resolveInvoiceCompanyName(companyConfig.name);
  const companyTagline = resolveInvoiceTagline(companyConfig.tagline);
  const shipping = order.shippingAddress || {
    name: 'Associate',
    address: '—',
    city: '—',
    state: '—',
    pincode: '',
    phone: '—',
  };

  const modalContent = (
    <div
      className="invoice-print-backdrop fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-6 overflow-hidden print:p-0 print:bg-white print:static print:inset-auto print:block print:h-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="invoice-print-card bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden print:max-h-none print:shadow-none print:border-none print:w-full print:m-0 print:overflow-visible"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Action Bar (Sticky at top, hidden in print) */}
        <div className="no-print shrink-0 print:hidden p-3.5 sm:px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/95 backdrop-blur-xs rounded-t-3xl z-10">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 text-xs sm:text-sm">Official Invoice Preview</span>
            <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-300">
              Original For Recipient
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-[#0c4a6e] hover:bg-[#082f49] text-white font-bold text-xs px-3.5 py-1.5 sm:py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable & Scrollable Invoice Container */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 font-sans text-slate-900 bg-white print:overflow-visible print:p-0" id="printable-invoice">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-5 border-b-2 border-slate-900 gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1 shadow-xs shrink-0">
                  <img
                    src="/flt-logo.jpg"
                    alt={companyFullName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight uppercase leading-tight">
                    {companyFullName}
                  </h1>
                  <p className="text-[10px] sm:text-[11px] text-sky-800 font-bold uppercase tracking-wider mt-0.5">
                    {companyTagline}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2 max-w-sm leading-relaxed">
                {companyConfig.address}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Phone: <strong>{companyConfig.supportPhone}</strong>
                {companyConfig.supportPhone2?.trim() && (
                  <> / <strong>{companyConfig.supportPhone2.trim()}</strong></>
                )}{' '}
                • Email: <strong>{companyConfig.supportEmail}</strong>
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block bg-[#0c4a6e] text-sky-300 font-extrabold text-xs px-3 py-1 rounded-lg">
                TAX INVOICE
              </span>
              <p className="font-mono text-xs text-slate-700 mt-1">
                GSTIN:{' '}
                <strong>
                  {companyConfig.gstNumber?.trim() || '03BLNPS9785B1ZM'}
                </strong>
              </p>
              <p className="text-xs text-emerald-800 font-semibold">
                {companyConfig.isoNumber}
              </p>
            </div>
          </div>

          {/* Invoice & Dispatch Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-b border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Invoice Number</span>
              <strong className="font-mono text-xs sm:text-sm text-slate-900">{order.invoiceNo}</strong>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Invoice Date</span>
              <strong className="text-slate-900">{order.date}</strong>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Order Number</span>
              <strong className="font-mono text-slate-900">{order.orderId}</strong>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Payment Mode</span>
              <strong className="text-emerald-700">{order.paymentMethod} (Paid)</strong>
            </div>
          </div>

          {/* Bill To & Ship To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-b border-slate-200 text-xs">
            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                Billed & Shipped To:
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{shipping.name}</p>
              <p className="text-slate-600 mt-0.5">{shipping.address}</p>
              <p className="text-slate-600">
                {shipping.city}, {shipping.state}{shipping.pincode ? ` - ${shipping.pincode}` : ''}
              </p>
              <p className="text-slate-600 mt-1">
                Contact: <strong>{shipping.phone}</strong>
              </p>
            </div>

            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                Logistics & Supply:
              </span>
              <p className="text-slate-700 mt-1">
                Courier Carrier: <strong>{order.courierName || 'DTDC Express Logistics'}</strong>
              </p>
              <p className="text-slate-700">
                Place of Supply: <strong>{shipping.state || 'India'} (Interstate/Intrastate)</strong>
              </p>
              <p className="text-slate-700">
                Reverse Charge Applicable: <strong>No</strong>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-5 border border-slate-200 rounded-[10px] overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#0c4a6e] text-white font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-2 text-center border-r border-[#0c4a6e]/40 w-12">SR. NO</th>
                  <th className="py-2.5 px-3 border-r border-[#0c4a6e]/40">Item & Description</th>
                  <th className="py-2.5 px-2 text-center border-r border-[#0c4a6e]/40">HSN</th>
                  <th className="py-2.5 px-2 text-center border-r border-[#0c4a6e]/40">Qty</th>
                  <th className="py-2.5 px-3 text-right border-r border-[#0c4a6e]/40">Price (₹)</th>
                  <th className="py-2.5 px-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity ?? 1) || 1;
                  const price = Number(item.price ?? 0) || 0;
                  const itemPrice = price * qty;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/70 border-b border-slate-200">
                      <td className="py-2.5 px-2 text-center font-mono border-r border-slate-200">{idx + 1}</td>
                      <td className="py-2.5 px-3 border-r border-slate-200">
                        <strong className="text-slate-900 block">{item.name}</strong>
                        <span className="text-[10px] text-sky-700 font-semibold">
                          Premium Sanitary Hygiene Product • IS 5405:2019 Certified
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono border-r border-slate-200">96190010</td>
                      <td className="py-2.5 px-2 text-center font-bold border-r border-slate-200">{qty}</td>
                      <td className="py-2.5 px-3 text-right font-mono border-r border-slate-200">₹{price.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">
                        ₹{itemPrice.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="mt-4 pt-4 border-t-2 border-slate-900 flex flex-col sm:flex-row justify-between gap-6 text-xs">
            <div className="max-w-xs space-y-1">
              <span className="font-bold text-slate-700 block text-[10px] uppercase">Terms & Conditions:</span>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                1. Goods once sold are covered under {companyFullName} 100% Quality Assurance Guarantee.
                2. Standard sanitary hygiene goods manufactured in accordance with IS 5405:2019 standards.
                3. Subject to Delhi/NCR jurisdiction.
              </p>
            </div>

            <div className="w-full sm:w-72 space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-mono">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (0%):</span>
                <span className="font-mono">₹0</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Charges:</span>
                <span className="text-emerald-700 font-bold">FREE (₹0)</span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-slate-900 text-sm font-black text-slate-900">
                <span>Grand Total:</span>
                <span className="text-base text-sky-800">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Electronic Invoice Footer */}
          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-[11px] text-slate-500">
            <p>Generated electronically by {companyFullName} Enterprise ERP.</p>
            <p className="text-[10px] text-slate-400">Authentic computer-generated invoice requiring no physical signature.</p>
          </div>
        </div>

        {/* Modal Bottom Close (Hidden in print) */}
        <div className="no-print shrink-0 print:hidden bg-slate-50 p-3.5 sm:px-6 border-t border-slate-200 flex justify-end gap-2.5 rounded-b-3xl">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c4a6e] hover:bg-[#082f49] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Close Invoice
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
