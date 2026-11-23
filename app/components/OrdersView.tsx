'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Truck,
  CheckCircle,
  Clock,
  FileText,
  Printer,
  ChevronRight,
  ExternalLink,
  Package,
  Calendar,
  XCircle,
  Plus
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Order } from '../types';

export const OrdersView: React.FC = () => {
  const {
    orders,
    setSelectedOrder,
    setInvoiceOrder,
    updateOrderStatus,
    cancelOrder
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedForShipping, setSelectedForShipping] = useState<Order | null>(null);
  const [courierInput, setCourierInput] = useState('DTDC Express');
  const [trackingInput, setTrackingInput] = useState('');

  const filteredOrders = orders.filter(o => {
    const matchesSearch =
      o.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.shippingAddress.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.shippingAddress.phone.includes(searchTerm) ||
      (o.trackingNo && o.trackingNo.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' || o.fulfillmentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
      case 'Confirmed - Packaging in Progress':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'Shipped':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by Order ID, Invoice #, Customer name, Phone, Tracking #..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#0d9488]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-hidden focus:border-[#0d9488]"
            >
              <option value="all">All Orders ({orders.length})</option>
              <option value="Confirmed - Packaging in Progress">Packaging in Progress</option>
              <option value="Shipped">Shipped in Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b-2 border-slate-300">
                <th className="py-3 px-4 border-r border-slate-300">Order & Invoice ID</th>
                <th className="py-3 px-4 border-r border-slate-300">Customer & Destination</th>
                <th className="py-3 px-4 border-r border-slate-300">Ordered Products</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Amount / BV</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Payment</th>
                <th className="py-3 px-4 text-center border-r border-slate-300">Fulfillment Status</th>
                <th className="py-3 px-4 text-right border-r border-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No orders found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.orderId} className="border-b border-slate-300 hover:bg-teal-50/40 even:bg-slate-50/50 transition-colors">
                    {/* Order ID */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <div>
                        <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                          {order.orderId}
                        </span>
                        <p className="font-mono text-[11px] text-teal-700 font-bold mt-0.5">{order.invoiceNo}</p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" /> {order.date}
                        </p>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <p className="font-bold text-slate-900">{order.shippingAddress.name}</p>
                      <p className="text-xs text-slate-500">{order.shippingAddress.phone}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">
                        {order.shippingAddress.city}, {order.shippingAddress.state} ({order.shippingAddress.pincode})
                      </p>
                    </td>

                    {/* Items */}
                    <td className="py-3 px-4 border-r border-slate-300">
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-xs font-medium text-slate-700">
                            <span className="font-bold text-slate-900">{item.quantity}×</span> {item.name}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Amount & BV */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <p className="font-black text-slate-900 text-sm">₹{order.amount.toLocaleString('en-IN')}</p>
                      <span className="inline-block text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200 mt-0.5">
                        +{order.bv} BV
                      </span>
                    </td>

                    {/* Payment */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        {order.paymentStatus}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{order.paymentMethod}</p>
                    </td>

                    {/* Fulfillment */}
                    <td className="py-3 px-4 text-center border-r border-slate-300">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadge(
                          order.fulfillmentStatus
                        )}`}
                      >
                        {order.fulfillmentStatus}
                      </span>
                      {order.trackingNo && (
                        <p className="font-mono text-[10px] text-slate-500 mt-1">
                          {order.courierName}: <strong>{order.trackingNo}</strong>
                        </p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right border-r border-slate-300">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Dispatch Button if packaging */}
                        {order.fulfillmentStatus === 'Confirmed - Packaging in Progress' && (
                          <button
                            onClick={() => {
                              setSelectedForShipping(order);
                              setTrackingInput(`DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`);
                            }}
                            className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs cursor-pointer"
                            title="Dispatch Order"
                          >
                            <Truck className="w-3.5 h-3.5" /> Ship
                          </button>
                        )}

                        {/* Delivered button if shipped */}
                        {order.fulfillmentStatus === 'Shipped' && (
                          <button
                            onClick={() => updateOrderStatus(order.orderId, 'Delivered')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs cursor-pointer"
                            title="Mark Delivered"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Mark Delivered
                          </button>
                        )}

                        {/* Invoice Button */}
                        <button
                          onClick={() => setInvoiceOrder(order)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 border border-slate-300 shadow-2xs cursor-pointer"
                          title="Generate GST Tax Invoice"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispatch Modal */}
      {selectedForShipping && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95">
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
