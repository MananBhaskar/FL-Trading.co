'use client';

import React, { useState, useMemo } from 'react';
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
import { TablePagination } from './TablePagination';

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
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);

  const filteredPayouts = useMemo(() => {
    return payouts.filter(p => {
      if (activeTab === 'pending') return p.status === 'Pending' || p.status === 'Approved';
      if (activeTab === 'processed') return p.status === 'Processed';
      return true;
    });
  }, [payouts, activeTab]);

  const paginatedPayouts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayouts.slice(start, start + itemsPerPage);
  }, [filteredPayouts, currentPage, itemsPerPage]);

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

      {/* Payouts Table Card (Exact iCampus Neu Syntax) */}
      <div className="neu-card p-6 space-y-4">
        {/* Table Header Controls & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Associate Payout Ledger & Settlement
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Direct NEFT / IMPS / UPI disbursement ledger with automated 5% TDS and 5% admin charges.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => { setActiveTab('pending'); setCurrentPage(1); }}
                className={`neu-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'pending'
                    ? 'bg-royal-700 text-white shadow-xs'
                    : 'text-charcoal-700'
                }`}
              >
                Pending ({payouts.filter(p => p.status === 'Pending' || p.status === 'Approved').length})
              </button>
              <button
                onClick={() => { setActiveTab('processed'); setCurrentPage(1); }}
                className={`neu-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'processed'
                    ? 'bg-royal-700 text-white shadow-xs'
                    : 'text-charcoal-700'
                }`}
              >
                Processed ({payouts.filter(p => p.status === 'Processed').length})
              </button>
              <button
                onClick={() => { setActiveTab('all'); setCurrentPage(1); }}
                className={`neu-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-royal-700 text-white shadow-xs'
                    : 'text-charcoal-700'
                }`}
              >
                All ({payouts.length})
              </button>
            </div>

            <button
              onClick={exportToCSV}
              className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-charcoal-700 hover:text-charcoal-900 cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-royal-700" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Payouts Table */}
        <div className="overflow-x-auto rounded-2xl border border-charcoal-300/30">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#E4ECF4] text-charcoal-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-charcoal-300/30">
              <tr>
                <th className="p-4">Claim ID & Date</th>
                <th className="p-4">Associate & PAN</th>
                <th className="p-4">Bank & UPI Account</th>
                <th className="p-4 text-right">Gross Claim</th>
                <th className="p-4 text-center">Deductions (10%)</th>
                <th className="p-4 text-right">Net Payable</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Settlement Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedPayouts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-charcoal-400">
                    <CreditCard className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No payout records found in this view</p>
                  </td>
                </tr>
              ) : (
                paginatedPayouts.map(p => (
                  <tr key={p.id} className="hover:bg-white/60 transition-colors">
                    <td className="p-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-charcoal-900 bg-charcoal-100 px-2 py-0.5 rounded border border-charcoal-200/60">
                        {p.id}
                      </span>
                      <p className="text-[10px] text-charcoal-400 mt-1">{p.requestDate}</p>
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-charcoal-900">{p.associateName}</p>
                      <p className="font-mono text-[11px] text-royal-700 font-semibold">{p.associateId}</p>
                      <p className="font-mono text-[10px] text-charcoal-400 mt-0.5">PAN: {p.pan}</p>
                    </td>

                    <td className="p-4">
                      <span className="inline-block text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2 py-0.5 rounded uppercase border border-charcoal-200/60">
                        {p.withdrawalMode}
                      </span>
                      {p.withdrawalMode === 'UPI' ? (
                        <p className="font-mono text-xs font-bold text-charcoal-900 mt-0.5">{p.bankDetails.upi || 'UPI on file'}</p>
                      ) : (
                        <div>
                          <p className="text-xs font-bold text-charcoal-900 mt-0.5">{p.bankDetails.bankName}</p>
                          <p className="font-mono text-[10px] text-charcoal-500">
                            A/c: {p.bankDetails.account} • IFSC: {p.bankDetails.ifsc}
                          </p>
                        </div>
                      )}
                    </td>

                    <td className="p-4 text-right font-black text-charcoal-900 whitespace-nowrap">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <span className="text-[11px] text-charcoal-700 font-semibold">
                        -₹{p.tdsDeduction + p.adminCharge}
                      </span>
                      <p className="text-[9px] text-charcoal-400">(TDS ₹{p.tdsDeduction} + Fee ₹{p.adminCharge})</p>
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <span className="font-black text-emerald-700 text-sm">
                        ₹{p.netPayable.toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          p.status === 'Processed'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : p.status === 'Approved'
                            ? 'bg-blue-100 text-blue-800 border-blue-200'
                            : p.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-rose-100 text-rose-800 border-rose-200'
                        }`}
                      >
                        {p.status}
                      </span>
                      {p.utrNumber && (
                        <p className="font-mono text-[10px] text-charcoal-500 mt-1">UTR: {p.utrNumber}</p>
                      )}
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status === 'Pending' && (
                          <button
                            onClick={() => approvePayout(p.id)}
                            className="neu-btn px-2.5 py-1 text-xs font-bold text-royal-700 hover:text-royal-900 rounded-xl cursor-pointer"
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
                              className="neu-btn px-2.5 py-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 rounded-xl flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3 text-emerald-600" /> Mark Paid
                            </button>
                            <button
                              onClick={() => setRejectId(p.id)}
                              className="neu-btn px-2.5 py-1 text-xs font-bold text-rose-700 hover:text-rose-900 rounded-xl cursor-pointer"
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

          {/* Table Pagination */}
          <TablePagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={filteredPayouts.length}
            itemLabel="Payout Claims"
          />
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
