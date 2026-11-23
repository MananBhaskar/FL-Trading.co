'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  Building,
  Zap,
  Download,
  AlertCircle,
  ShieldCheck,
  Send,
  Calendar,
  Layers
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { PayoutRequest } from '../types';

export const PayoutsView: React.FC = () => {
  const {
    payouts,
    approvePayout,
    markPayoutProcessed,
    rejectPayout,
    runSundayClosing,
    companyConfig,
    showToast
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'pending' | 'processed' | 'all'>('pending');
  const [selectedForUTR, setSelectedForUTR] = useState<PayoutRequest | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filteredPayouts = payouts.filter(p => {
    if (activeTab === 'pending') return p.status === 'Pending' || p.status === 'Approved';
    if (activeTab === 'processed') return p.status === 'Processed';
    return true;
  });

  const handleUTRSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForUTR) return;
    markPayoutProcessed(selectedForUTR.id, utrInput || `UTR${Date.now()}`);
    setSelectedForUTR(null);
    setUtrInput('');
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId) return;
    rejectPayout(rejectId, rejectReason || 'Bank account details mismatch');
    setRejectId(null);
    setRejectReason('');
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Payout ID', 'Associate ID', 'Name', 'Phone', 'Mode', 'Bank', 'Account / UPI', 'IFSC', 'PAN', 'Gross (INR)', 'TDS 5%', 'Admin 5%', 'Net Payable', 'Status', 'UTR'];
    const rows = payouts.map(p => [
      p.id,
      p.associateId,
      `"${p.associateName}"`,
      p.phone,
      p.withdrawalMode,
      `"${p.bankDetails.bankName || 'N/A'}"`,
      `"${p.withdrawalMode === 'UPI' ? p.bankDetails.upi : p.bankDetails.account}"`,
      p.bankDetails.ifsc || 'N/A',
      p.pan,
      p.amount,
      p.tdsDeduction,
      p.adminCharge,
      p.netPayable,
      p.status,
      p.utrNumber || 'N/A'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SSH_Payout_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported payout ledger CSV successfully!', 'success');
  };

  const totalGrossPending = payouts.filter(p => p.status === 'Pending' || p.status === 'Approved').reduce((s, p) => s + p.amount, 0);
  const totalNetPending = payouts.filter(p => p.status === 'Pending' || p.status === 'Approved').reduce((s, p) => s + p.netPayable, 0);
  const totalProcessedAmount = payouts.filter(p => p.status === 'Processed').reduce((s, p) => s + p.netPayable, 0);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Payout Liability</span>
          <p className="text-2xl font-black text-amber-600 mt-2">₹{totalNetPending.toLocaleString('en-IN')}</p>
          <p className="text-xs text-slate-500 mt-1">Gross ₹{totalGrossPending.toLocaleString('en-IN')} (Net after 10% TDS & fee)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Disbursed (Life-to-Date)</span>
          <p className="text-2xl font-black text-emerald-700 mt-2">₹{totalProcessedAmount.toLocaleString('en-IN')}</p>
          <p className="text-xs text-slate-500 mt-1">Processed via Direct NEFT / IMPS / UPI</p>
        </div>

        <div className="bg-[#032e29] text-white p-5 rounded-2xl border border-teal-500/30 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">Settlement Window</span>
            <p className="text-sm font-black text-white mt-1">Mon, Tue, Wed Transfer Window</p>
            <p className="text-[11px] text-teal-200/80">Following Sunday Midnight closing</p>
          </div>
          <button
            onClick={runSundayClosing}
            className="mt-3 flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs transition-colors"
          >
            <Zap className="w-3.5 h-3.5 fill-slate-950" />
            Run Weekly Settlement
          </button>
        </div>
      </div>

      {/* Tabs & CSV Export */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'pending'
                ? 'bg-[#0d9488] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Pending Claims ({payouts.filter(p => p.status === 'Pending' || p.status === 'Approved').length})
          </button>
          <button
            onClick={() => setActiveTab('processed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'processed'
                ? 'bg-[#0d9488] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Processed Payouts ({payouts.filter(p => p.status === 'Processed').length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-[#0d9488] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Ledger ({payouts.length})
          </button>
        </div>

        <button
          onClick={exportToCSV}
          className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3.5 py-2 rounded-xl text-xs border border-slate-200 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-[#0d9488]" />
          <span>Export Bank CSV</span>
        </button>
      </div>

      {/* Payouts Table */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b-2 border-slate-300">
                <th className="py-3 px-4 border-r border-slate-300">Claim ID & Date</th>
                <th className="py-3 px-4 border-r border-slate-300">Associate & PAN</th>
                <th className="py-3 px-4 border-r border-slate-300">Bank & UPI Account</th>
                <th className="py-3 px-4 text-right border-r border-slate-300">Gross Claim</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Deductions (10%)</th>
                <th className="py-3 px-4 text-right border-r border-slate-300">Net Payable</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Status</th>
                <th className="py-3 px-4 text-right border-r border-slate-300">Settlement Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayouts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No payout records found in this view.
                  </td>
                </tr>
              ) : (
                filteredPayouts.map(p => (
                  <tr key={p.id} className="border-b border-slate-300 hover:bg-teal-50/40 even:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 border-r border-slate-300">
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300">
                        {p.id}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-1">{p.requestDate}</p>
                    </td>

                    <td className="py-3 px-4 border-r border-slate-300">
                      <p className="font-bold text-slate-900">{p.associateName}</p>
                      <p className="font-mono text-[11px] text-teal-700 font-semibold">{p.associateId}</p>
                      <p className="font-mono text-[10px] text-slate-500">PAN: {p.pan}</p>
                    </td>

                    <td className="py-3 px-4 border-r border-slate-300">
                      <span className="inline-block text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded uppercase border border-slate-300">
                        {p.withdrawalMode}
                      </span>
                      {p.withdrawalMode === 'UPI' ? (
                        <p className="font-mono text-xs font-bold text-slate-900 mt-0.5">{p.bankDetails.upi || 'UPI on file'}</p>
                      ) : (
                        <div>
                          <p className="text-xs font-bold text-slate-900">{p.bankDetails.bankName}</p>
                          <p className="font-mono text-[11px] text-slate-500">
                            A/c: {p.bankDetails.account} • IFSC: {p.bankDetails.ifsc}
                          </p>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-black text-slate-900 border-r border-slate-300">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <span className="text-[11px] text-slate-700 font-semibold">
                        -₹{p.tdsDeduction + p.adminCharge}
                      </span>
                      <p className="text-[9px] text-slate-400">(TDS ₹{p.tdsDeduction} + Fee ₹{p.adminCharge})</p>
                    </td>

                    <td className="py-3 px-4 text-right border-r border-slate-300">
                      <span className="font-black text-emerald-700 text-base">
                        ₹{p.netPayable.toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <span
                        className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          p.status === 'Processed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : p.status === 'Approved'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : p.status === 'Pending'
                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                        }`}
                      >
                        {p.status}
                      </span>
                      {p.utrNumber && (
                        <p className="font-mono text-[10px] text-slate-500 mt-0.5">UTR: {p.utrNumber}</p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right border-r border-slate-300">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status === 'Pending' && (
                          <button
                            onClick={() => approvePayout(p.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            Approve
                          </button>
                        )}

                        {(p.status === 'Pending' || p.status === 'Approved') && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedForUTR(p);
                                setUtrInput(`UTR${Date.now().toString().slice(-8)}`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Mark Paid
                            </button>
                            <button
                              onClick={() => setRejectId(p.id)}
                              className="text-rose-600 hover:bg-rose-50 font-bold text-xs px-2 py-1 rounded-lg"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {p.status === 'Processed' && (
                          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Settled
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* UTR Modal */}
      {selectedForUTR && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-600" />
              Settle Payout Claim #{selectedForUTR.id}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Associate: <strong>{selectedForUTR.associateName}</strong> • Net Amount: <strong>₹{selectedForUTR.netPayable.toLocaleString('en-IN')}</strong>
            </p>

            <form onSubmit={handleUTRSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Bank Reference Number / IMPS UTR:
                </label>
                <input
                  type="text"
                  value={utrInput}
                  onChange={e => setUtrInput(e.target.value)}
                  placeholder="Enter Bank UTR (e.g. HDFC2411220912)"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedForUTR(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md"
                >
                  Confirm Bank Transfer Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 text-rose-600">
              <AlertCircle className="w-5 h-5" />
              Reject Payout Claim #{rejectId}
            </h3>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Reason for Rejection:
                </label>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="e.g. Bank Account IFSC mismatch or KYC document missing"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 h-24"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectId(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
