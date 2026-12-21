'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/planData';
import { useApp } from '../context/AppContext';
import { ProductItem } from '../types/product';

interface InvoiceModalProps {
  order: any;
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
  const { products, starterProduct, companyInfo } = useApp();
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

  if (!order || !mounted) return null;

  const handlePrint = () => {
    document.body.classList.add('printing-invoice');
    requestAnimationFrame(() => {
      window.print();
    });
  };

  const items = Array.isArray(order.items) ? order.items : [];
  const grandTotal = Math.round(Number(order.amount ?? order.total ?? 0));
  const taxable = grandTotal;
  const gstEach = 0;

  const invoiceNo = order.invoiceNo || order.invoiceNumber || 'INV-FLT-00001';
  const orderRef = order.orderId || order.orderNumber || '—';
  const invoiceDate = order.date || order.invoiceDate || '—';

  const billedName = order.shippingAddress?.name || order.billTo?.name || '—';
  const billedAddress = order.shippingAddress?.address || '';
  const billedCityState = [order.shippingAddress?.city, order.shippingAddress?.state].filter(Boolean).join(', ');
  const billedPincode = order.shippingAddress?.pincode || '';
  const billedPhone = order.shippingAddress?.phone || order.billTo?.phone || '—';

  const totalBv = Number(
    order.bv ??
      items.reduce(
        (sum: number, item: any) => sum + (Number(item.bv) || 0) * (Number(item.quantity ?? item.qty) || 1),
        0
      )
  );

  const rawGst = companyInfo.gstNumber || order.companyDetails?.gstin || COMPANY_INFO.gstNumber;
  const companyFullName = resolveInvoiceCompanyName(companyInfo.name);
  const companyTagline = resolveInvoiceTagline(companyInfo.tagline);
  const companyAddress = companyInfo.address || order.companyDetails?.address || COMPANY_INFO.address;
  const companyGstin = rawGst ? String(rawGst).trim() : '';
  const companyPhone = companyInfo.supportPhone || COMPANY_INFO.supportPhone;
  const companyPhone2 = companyInfo.supportPhone2?.trim() || '';
  const companyEmail = companyInfo.supportEmail || COMPANY_INFO.supportEmail;

  const modalContent = (
    <div
      className="invoice-print-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto text-left"
      onClick={onClose}
    >
      <div
        className="invoice-print-card bg-white text-slate-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto relative flex flex-col max-h-[92vh] text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar (Hidden during print) */}
        <div className="no-print bg-[#0c4a6e] text-white px-5 py-3.5 flex items-center justify-between border-b border-[#0c4a6e]/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#38bdf8] shrink-0" />
            <span className="font-bold text-sm tracking-wide">Official Tax Invoice Slip</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice modal"
              className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Area */}
        <div id="printable-invoice" className="p-5 sm:p-8 space-y-6 overflow-y-auto text-slate-800 bg-white text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b border-slate-200">
            <div className="space-y-1.5 max-w-md">
              <div className="flex items-center gap-3">
                <div className="w-14 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1 shadow-xs shrink-0">
                  <img
                    src="/flt-logo.jpg"
                    alt={companyFullName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#0c4a6e] tracking-tight leading-tight uppercase">
                    {companyFullName}
                  </h2>
                  <p className="text-[11px] text-sky-700 font-semibold mt-0.5">
                    {companyTagline} • {companyInfo.isoNumber || COMPANY_INFO.isoNumber}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                {companyAddress}
              </p>
              <p className="text-xs text-slate-600">
                <strong>Phone:</strong> {companyPhone}
                {companyPhone2 && <> / {companyPhone2}</>} <span className="text-slate-300 mx-1">|</span> <strong>Email:</strong> {companyEmail}
              </p>
              {companyGstin && (
                <p className="text-xs text-slate-600">
                  <strong>GSTIN:</strong> {companyGstin}
                </p>
              )}
            </div>

            <div className="sm:text-right shrink-0 space-y-2">
              <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                Original Tax Invoice
              </span>
              <div className="text-xs space-y-0.5">
                <p className="font-black text-slate-900 text-sm font-mono">{invoiceNo}</p>
                <p className="text-slate-500">Order: <span className="font-mono font-semibold text-slate-700">{orderRef}</span></p>
                <p className="text-slate-500">Date: {invoiceDate}</p>
              </div>
            </div>
          </div>

          {/* Billed To / Order Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
            <div className="space-y-1">
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-wider mb-1.5">
                Billed &amp; Shipped To
              </p>
              <p className="font-extrabold text-slate-900 text-sm">{billedName}</p>
              {billedAddress && <p className="text-slate-600 leading-relaxed">{billedAddress}</p>}
              {(billedCityState || billedPincode) && (
                <p className="text-slate-600">
                  {billedCityState}
                  {billedPincode ? `${billedCityState ? ' - ' : ''}${billedPincode}` : ''}
                </p>
              )}
              <p className="text-slate-600 pt-0.5">
                Phone: <span className="font-mono font-semibold text-slate-800">{billedPhone}</span>
              </p>
            </div>

            <div className="space-y-1.5 sm:border-l sm:border-slate-200 sm:pl-5">
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-wider mb-1.5">
                Order Summary Details
              </p>
              <div className="flex justify-between gap-2 text-slate-700">
                <span className="text-slate-500">Payment Status:</span>
                <strong className="text-emerald-600 font-bold uppercase">
                  {order.paymentStatus || 'PAID (SUCCESS)'}
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-slate-700">
                <span className="text-slate-500">Payment Method:</span>
                <strong className="text-right font-semibold text-slate-900">
                  {order.paymentMethod || 'Online / Wallet'}
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-slate-700">
                <span className="text-slate-500">Tracking AWB:</span>
                <strong className="font-mono text-slate-900">{order.trackingNo || 'Assigned on Dispatch'}</strong>
              </div>
              <div className="flex justify-between gap-2 text-slate-700">
                <span className="text-slate-500">Business Volume:</span>
                <strong className="text-sky-700 font-extrabold">{totalBv} BV</strong>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="bg-[#0c4a6e] text-white">
                <tr>
                  <th className="py-3 px-4 font-bold">Item &amp; Description</th>
                  <th className="py-3 px-2.5 font-bold text-center">HSN</th>
                  <th className="py-3 px-2.5 font-bold text-center">Qty</th>
                  <th className="py-3 px-2.5 font-bold text-center">Packs</th>
                  <th className="py-3 px-3 font-bold text-right">Rate</th>
                  <th className="py-3 px-3 font-bold text-right">GST 0%</th>
                  <th className="py-3 px-4 font-bold text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item: any, idx: number) => {
                  const qty = Number(item.quantity ?? item.qty ?? 1) || 1;
                  const unitPrice = Number(item.price ?? item.unitPrice ?? 0);
                  const itemPrice = Number(item.amount ?? unitPrice * qty);
                  const itemRate = unitPrice || Math.round(itemPrice / qty);

                  const explicitPacks = Number(item.packs ?? item.totalPacks);
                  const packsPerUnit = Number(item.packCount ?? item.packsPerUnit);

                  const resolveMatchedProduct = (): ProductItem | undefined => {
                    const itemName = String(item.name || '').trim().toLowerCase();
                    const itemPid = String(item.productId ?? '').trim();
                    const isStarterItem =
                      itemName.includes('starter') ||
                      itemName.includes('activation') ||
                      String(order.orderType || '').toUpperCase() === 'ACTIVATION';

                    if (itemName) {
                      const byName = products.find((p) => p.name.trim().toLowerCase() === itemName);
                      if (byName) return byName;
                    }
                    if (isStarterItem) {
                      return products.find((p) => p.isStarterKit) || starterProduct;
                    }
                    if (itemPid && itemPid !== '1') {
                      const byId = products.find(
                        (p) => String(p.id) === itemPid || (p.dbId !== undefined && String(p.dbId) === itemPid)
                      );
                      if (byId) return byId;
                    }
                    if (itemRate > 0) {
                      const byPrice = products.find(
                        (p) => !p.isStarterKit && Math.round(Number(p.price)) === Math.round(itemRate)
                      );
                      if (byPrice) return byPrice;
                    }
                    return undefined;
                  };

                  const matchedProduct = resolveMatchedProduct();
                  const productPackCount = Number(matchedProduct?.packCount ?? 0);
                  const parsedPacksMatch = String(item.name || item.size || '').match(/(\d+)\s*Packs?/i);
                  const parsedPacks = parsedPacksMatch ? Number(parsedPacksMatch[1]) : 0;

                  const totalPacks =
                    Number.isFinite(explicitPacks) && explicitPacks > 0
                      ? explicitPacks
                      : Number.isFinite(packsPerUnit) && packsPerUnit > 0
                        ? packsPerUnit * qty
                        : Number.isFinite(productPackCount) && productPackCount > 0
                          ? productPackCount * qty
                          : parsedPacks > 0
                            ? parsedPacks * qty
                            : null;
                  const itemBv = item.bv ? Number(item.bv) * qty : null;
                  const subParts = [
                    item.padCount ? `${item.padCount} Pads` : null,
                    item.size || 'XL with Wings • Anion Strip',
                    itemBv ? `${itemBv} BV` : null,
                  ].filter(Boolean);

                  return (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{subParts.join(' • ')}</div>
                      </td>
                      <td className="py-3 px-2.5 text-center text-slate-600 font-mono">96190010</td>
                      <td className="py-3 px-2.5 text-center font-bold text-slate-800">{qty}</td>
                      <td className="py-3 px-2.5 text-center font-bold text-slate-800">
                        {totalPacks !== null ? totalPacks : '—'}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600 font-mono">₹{itemRate.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right text-slate-600 font-mono">₹0</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">₹{itemPrice.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Notes & Tax Breakdown */}
          <div className="flex flex-col-reverse sm:flex-row justify-between items-start gap-6 pt-1">
            <ul className="text-[11px] text-slate-500 max-w-sm space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Goods once sold are covered under {companyFullName} 100% Quality Assurance.</li>
              <li>This is a computer-generated tax invoice and requires no physical signature.</li>
              {totalBv > 0 && (
                <li>{totalBv} BV has been allocated to your associate account ID upon confirmation.</li>
              )}
            </ul>

            <div className="w-full sm:w-72 space-y-2 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200 shrink-0">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value:</span>
                <span className="font-mono font-semibold text-slate-800">₹{taxable.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Central GST (CGST 0%):</span>
                <span className="font-mono">₹{gstEach.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>State GST (SGST 0%):</span>
                <span className="font-mono">₹{gstEach.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping &amp; Handling:</span>
                <span className="text-emerald-600 font-bold">FREE</span>
              </div>
              <div className="pt-2.5 border-t-2 border-slate-900 flex justify-between items-baseline font-black text-slate-900 text-sm">
                <span>Grand Total (INR):</span>
                <span className="text-[#0c4a6e] text-base font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500">
            Thank you for choosing {companyFullName} &amp; Skyfee™ • Empowering Wellness &amp; Entrepreneurship
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="no-print bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-[#38bdf8]" />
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
