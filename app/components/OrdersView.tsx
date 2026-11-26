'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  Search,
  Truck,
  CheckCircle,
  FileText
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Order } from '../types';
import { TablePagination } from './TablePagination';

export const OrdersView: React.FC = () => {
  const {
    orders,
    setInvoiceOrder,
    updateOrderStatus
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedForShipping, setSelectedForShipping] = useState<Order | null>(null);
  const [courierInput, setCourierInput] = useState('DTDC Express');
  const [trackingInput, setTrackingInput] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollLeft = 0;
    }
  }, [currentPage]);

  const filteredOrders = useMemo(() => {
    const q = (searchTerm || '').toLowerCase().trim();
    return (orders || []).filter(o => {
      if (!o) return false;
      const matchesSearch = !q ||
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.invoiceNo || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.name || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.phone || '').includes(searchTerm) ||
        (o.trackingNo && o.trackingNo.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === 'all' || o.fulfillmentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(start, start + itemsPerPage);
  }, [filteredOrders, currentPage, itemsPerPage]);

  const handleShipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForShipping) return;
    updateOrderStatus(
      selectedForShipping.orderId,
      'Shipped',
      courierInput,
      trackingInput || `TRK${Date.now()}`
    );
    setSelectedForShipping(null);
  };

  const getStatusBadge = (status: Order['fulfillmentStatus']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-charcoal-100 text-charcoal-700 border-charcoal-200';
    }
  };

  const getPaymentBadge = (status: Order['paymentStatus']) => {
    switch (status) {
      case 'Paid':
        return 'text-emerald-800 bg-emerald-100 border-emerald-200';
      case 'Pending':
        return 'text-amber-800 bg-amber-100 border-amber-200';
      case 'Failed':
      case 'Refunded':
        return 'text-rose-800 bg-rose-100 border-rose-200';
      default:
        return 'text-slate-700 bg-slate-100 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Orders Table Card (Exact iCampus Neu Syntax) */}
      <div className="neu-card p-6 space-y-4">
        {/* Table Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Customer Orders & Invoicing Ledger
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Real-time order fulfillment, tracking numbers, and GST tax invoice generation.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders, invoice, customer..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-56 sm:w-72 pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 transition-all shadow-xs"
              />
            </div>

            {/* Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer"
            >
              <option value="all">All Orders ({orders.length})</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Shipped">Shipped in Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Orders Table Container (Sliding Table) */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm bg-white overflow-hidden">
          <div
            ref={tableContainerRef}
            className="table-responsive-sliding w-full"
            style={{
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              display: 'block'
            }}
          >
            <table className="admin-table w-full min-w-[920px]">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="text-center whitespace-nowrap">Order ID</th>
                  <th className="text-center whitespace-nowrap">Date</th>
                  <th className="text-center whitespace-nowrap">Name</th>
                  <th className="min-w-[210px] text-center whitespace-nowrap">Ordered Products</th>
                  <th className="text-center whitespace-nowrap">Amount</th>
                  <th className="text-center whitespace-nowrap">Payment Status</th>
                  <th className="text-center whitespace-nowrap">Order Status</th>
                  <th className="text-center whitespace-nowrap">Action</th>
                </tr>
              </thead>
            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-charcoal-400">
                    <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No orders found matching criteria</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">Try clearing search or filter options</p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order, idx) => {
                  const rowOrderId = order.orderId?.trim() ? order.orderId : String((currentPage - 1) * itemsPerPage + idx + 1);
                  return (
                  <tr key={order.orderId || idx} className="hover:bg-slate-50/70 transition-colors">
                    {/* Order ID (or 1, 2, 3, 4 fallback) */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {rowOrderId}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-3 whitespace-nowrap text-xs font-medium text-slate-700">
                      {order.date || 'Today'}
                    </td>

                    {/* Name */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <p className="font-bold text-slate-900 text-xs">
                        {order.shippingAddress?.name || 'Direct Customer'}
                      </p>
                    </td>

                    {/* Quantity with Product Name */}
                    <td className="py-3 px-3">
                      <div className="space-y-1">
                        {order.items.map((item, itemIdx) => (
                          <div
                            key={itemIdx}
                            className="text-xs font-medium text-slate-800 flex items-center gap-1.5"
                            title={`${item.quantity}× ${item.name}`}
                          >
                            <span className="font-bold text-slate-900 shrink-0 bg-slate-100 px-1 rounded text-[11px]">
                              {item.quantity}×
                            </span>
                            <span className="font-semibold text-slate-800 leading-snug">
                              {item.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <p className="font-black text-slate-900 text-sm">₹{order.amount.toLocaleString('en-IN')}</p>
                    </td>

                    {/* Payment Status */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getPaymentBadge(order.paymentStatus)}`}>
                        <CheckCircle className="w-3 h-3" />
                        {order.paymentStatus}
                      </span>
                    </td>

                    {/* Order Status */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                          order.fulfillmentStatus
                        )}`}
                      >
                        {order.fulfillmentStatus}
                      </span>
                    </td>

                    {/* Action (includes Invoice) */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {order.fulfillmentStatus === 'Confirmed' && (
                          <button
                            onClick={() => {
                              setSelectedForShipping(order);
                              setTrackingInput(`DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`);
                            }}
                            className="px-2 py-1 text-[11px] font-bold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl flex items-center gap-1 cursor-pointer shadow-xs transition-all"
                            title="Dispatch Order"
                          >
                            <Truck className="w-3 h-3 text-amber-600" /> Ship
                          </button>
                        )}

                        {order.fulfillmentStatus === 'Shipped' && (
                          <button
                            onClick={() => updateOrderStatus(order.orderId, 'Delivered')}
                            className="px-2 py-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center gap-1 cursor-pointer shadow-xs transition-all"
                            title="Mark Delivered"
                          >
                            <CheckCircle className="w-3 h-3 text-emerald-600" /> Delivered
                          </button>
                        )}

                        <button
                          onClick={() => setInvoiceOrder(order)}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 shadow-xs transition-all"
                          title="Generate GST Tax Invoice"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table Pagination Component */}
      <TablePagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        totalItems={filteredOrders.length}
        itemLabel="Orders"
      />
    </div>

      {/* Dispatch Modal */}
      {selectedForShipping && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0d9488]" />
              Dispatch Order #{selectedForShipping.orderId}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Customer: <strong>{selectedForShipping.shippingAddress.name}</strong> ({selectedForShipping.shippingAddress.city})
            </p>

            <form onSubmit={handleShipSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Courier Partner Name:
                </label>
                <select
                  value={courierInput}
                  onChange={e => setCourierInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-[#0d9488]"
                >
                  <option value="DTDC Express">DTDC Express Logistics</option>
                  <option value="Delhivery Surface">Delhivery Surface</option>
                  <option value="BlueDart Express">BlueDart Express Air</option>
                  <option value="India Post Speed Post">India Post Speed Post</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  AWB / Tracking Number:
                </label>
                <input
                  type="text"
                  value={trackingInput}
                  onChange={e => setTrackingInput(e.target.value)}
                  placeholder="Enter tracking number"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0d9488]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedForShipping(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md"
                >
                  Confirm Shipment & Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
