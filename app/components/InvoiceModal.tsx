'use client';

import React from 'react';
import { X, Printer, Download, CheckCircle, ShieldCheck } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Order } from '../types';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { companyConfig } = useAdmin();

  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const taxableAmount = order.taxBreakdown?.taxableAmount || Math.round(order.amount / 1.12);
  const cgst = order.taxBreakdown?.cgst || Math.round(taxableAmount * 0.06);
  const sgst = order.taxBreakdown?.sgst || Math.round(taxableAmount * 0.06);

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-300 animate-in fade-in-50 zoom-in-95 my-8">
        {/* Modal Action Bar (Hidden in print) */}
        <div className="print:hidden p-4 border-b border-slate-300 flex items-center justify-between bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 text-sm">Official GST Tax Invoice Preview</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-300">
              Original For Recipient
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div className="p-6 sm:p-10 font-sans text-slate-900 bg-white" id="printable-invoice">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b-2 border-slate-900 gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#0d9488] text-white flex items-center justify-center font-black text-lg">
                  SS
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">SS HEALTHCARE</h1>
                  <p className="text-[11px] text-teal-800 font-bold uppercase tracking-wider">
                    {companyConfig.tagline}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2 max-w-sm leading-relaxed">
                {companyConfig.address}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Phone: <strong>{companyConfig.supportPhone}</strong> • Email: <strong>{companyConfig.supportEmail}</strong>
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block bg-[#022420] text-teal-300 font-extrabold text-xs px-3 py-1 rounded">
                TAX INVOICE
              </span>
              <p className="font-mono text-xs text-slate-700 mt-1">
                GSTIN: <strong>{companyConfig.gstNumber}</strong>
              </p>
              <p className="font-mono text-xs text-slate-700">
                CIN: <strong>{companyConfig.cin}</strong>
              </p>
              <p className="text-xs text-emerald-800 font-semibold">
                {companyConfig.isoNumber}
              </p>
            </div>
          </div>

          {/* Invoice & Dispatch Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-300 text-xs">
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Invoice Number</span>
              <strong className="font-mono text-sm text-slate-900">{order.invoiceNo}</strong>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-b border-slate-300 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-300">
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                Billed & Shipped To:
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{order.shippingAddress.name}</p>
              <p className="text-slate-600 mt-0.5">{order.shippingAddress.address}</p>
              <p className="text-slate-600">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
              <p className="text-slate-600 mt-1">
                Contact: <strong>{order.shippingAddress.phone}</strong>
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-300 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                Logistics & Dispatch:
              </span>
              <p className="text-slate-700 mt-1">
                Courier Carrier: <strong>{order.courierName || 'DTDC Express Logistics'}</strong>
              </p>
              <p className="text-slate-700 font-mono">
                Tracking AWB: <strong>{order.trackingNo || 'DTDC8492031IN'}</strong>
              </p>
              <p className="text-slate-700">
                Place of Supply: <strong>{order.shippingAddress.state} (Interstate/Intrastate)</strong>
              </p>
              <p className="text-slate-700">
                Reverse Charge Applicable: <strong>No</strong>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-6 border border-slate-400 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3 border-r border-slate-700">#</th>
                  <th className="py-2.5 px-3 border-r border-slate-700">Item Description (Skyfee™ Anion)</th>
                  <th className="py-2.5 px-3 text-center border-r border-slate-700">HSN Code</th>
                  <th className="py-2.5 px-3 text-center border-r border-slate-700">Qty</th>
                  <th className="py-2.5 px-3 text-right border-r border-slate-700">Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right border-r border-slate-700">Taxable (₹)</th>
                  <th className="py-2.5 px-3 text-right border-r border-slate-700">CGST (6%)</th>
                  <th className="py-2.5 px-3 text-right border-r border-slate-700">SGST (6%)</th>
                  <th className="py-2.5 px-3 text-right border-r border-slate-700">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {order.items.map((item, idx) => {
                  const lineTaxable = Math.round((item.price * item.quantity) / 1.12);
                  const lineTax = Math.round(lineTaxable * 0.06);
                  return (
                    <tr key={idx} className="hover:bg-slate-50 border-b border-slate-300">
                      <td className="py-3 px-3 font-mono text-slate-500 border-r border-slate-300">{idx + 1}</td>
                      <td className="py-3 px-3 border-r border-slate-300">
                        <strong className="text-slate-900 block">{item.name}</strong>
                        <span className="text-[10px] text-teal-700 font-semibold">
                          +{item.bv * item.quantity} BV Credited to Associate Account
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono border-r border-slate-300">96190010</td>
                      <td className="py-3 px-3 text-center font-bold border-r border-slate-300">{item.quantity}</td>
                      <td className="py-3 px-3 text-right font-mono border-r border-slate-300">₹{item.price}</td>
                      <td className="py-3 px-3 text-right font-mono border-r border-slate-300">₹{lineTaxable}</td>
                      <td className="py-3 px-3 text-right font-mono border-r border-slate-300">₹{lineTax}</td>
                      <td className="py-3 px-3 text-right font-mono border-r border-slate-300">₹{lineTax}</td>
                      <td className="py-3 px-3 text-right font-black text-slate-900 border-r border-slate-300">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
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
                1. Goods once sold are covered under SS Healthcare 100% Quality Assurance Guarantee.
                2. Standard sanitary hygiene goods manufactured in accordance with IS 5405:2019 standards.
                3. Subject to Delhi/NCR jurisdiction.
              </p>
            </div>

            <div className="w-full sm:w-72 space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value:</span>
                <span className="font-mono">₹{taxableAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST (6.0%):</span>
                <span className="font-mono">₹{cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST (6.0%):</span>
                <span className="font-mono">₹{sgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Charges:</span>
                <span className="text-emerald-700 font-bold">FREE (₹0)</span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-slate-900 text-sm font-black text-slate-900">
                <span>Grand Total:</span>
                <span className="text-base text-teal-800">₹{order.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Signature / Company Seal */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
            <div className="text-[11px] text-slate-500">
              <p>Generated electronically by SS Healthcare Enterprise ERP.</p>
              <p className="text-[10px] text-slate-400">Authentic computer-generated invoice requiring no physical signature.</p>
            </div>

            <div className="text-center">
              <div className="h-10 flex items-center justify-center">
                <span className="font-script text-slate-700 italic font-bold">Rajesh Verma</span>
              </div>
              <p className="text-xs font-bold text-slate-900">Authorized Signatory</p>
              <p className="text-[10px] text-slate-500 font-medium">For SS Healthcare</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
