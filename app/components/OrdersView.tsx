'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  Search,
  Truck,
  CheckCircle,
  FileText,
  Eye,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  MapPin,
  Package,
  CreditCard,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { BackendDispatchStatus, BackendOrderStatus, Order } from '../types';
import { orderService } from '../services/orderService';
import { TablePagination } from './TablePagination';
import { CustomSelect } from './CustomSelect';

export const OrdersView: React.FC = () => {
  const {
    orders,
    isOrdersLoading,
    refreshOrders,
    getOrderById,
    setInvoiceOrder,
    updateOrderStatus,
    dispatchOrder,
    updateOrder,
    deleteOrder,
    tr
  } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [unifiedFilter, setUnifiedFilter] = useState<string>('ALL');
  const [serverOrders, setServerOrders] = useState<Order[] | null>(null);
  const [isQueryingServer, setIsQueryingServer] = useState(false);

  // Modals state
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const [selectedForShipping, setSelectedForShipping] = useState<Order | null>(null);
  const [courierInput, setCourierInput] = useState('DTDC Express');
  const [trackingInput, setTrackingInput] = useState('');
  const [dispatchNotesInput, setDispatchNotesInput] = useState('');
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [trackingError, setTrackingError] = useState<string>('');

  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<BackendOrderStatus>('PAID');
  const [editDispatchStatus, setEditDispatchStatus] = useState<BackendDispatchStatus>('PENDING');
  const [editTracking, setEditTracking] = useState('');
  const [editDispatchNotes, setEditDispatchNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollLeft = 0;
    }
  }, [currentPage]);

  // Unified query params for server: status/type/search
  const hasServerFilters = unifiedFilter !== 'ALL' || Boolean(searchTerm.trim());

  const getServerFilterParams = () => {
    const params: { status?: string; type?: string; search?: string } = {};
    if (searchTerm.trim()) params.search = searchTerm.trim();
    if (unifiedFilter === 'STATUS_CONFIRMED') params.status = 'Confirmed';
    else if (unifiedFilter === 'STATUS_SHIPPED') params.status = 'Shipped';
    else if (unifiedFilter === 'STATUS_DELIVERED') params.status = 'Delivered';
    else if (unifiedFilter === 'STATUS_CANCELLED') params.status = 'Cancelled';
    return params;
  };

  useEffect(() => {
    if (!hasServerFilters) {
      setServerOrders(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsQueryingServer(true);
      try {
        const res = await orderService.getOrders(getServerFilterParams());
        if (!cancelled) {
          if (res.success && Array.isArray(res.data)) {
            setServerOrders(res.data);
          } else {
            setServerOrders(null);
          }
        }
      } catch {
        if (!cancelled) setServerOrders(null);
      } finally {
        if (!cancelled) setIsQueryingServer(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasServerFilters, unifiedFilter, searchTerm, orders]);

  const handleManualRefresh = async () => {
    await refreshOrders();
    if (hasServerFilters) {
      setIsQueryingServer(true);
      try {
        const res = await orderService.getOrders(getServerFilterParams());
        if (res.success && Array.isArray(res.data)) {
          setServerOrders(res.data);
        }
      } finally {
        setIsQueryingServer(false);
      }
    }
  };

  const paidOrders = useMemo(
    () => (orders || []).filter(o => o && o.paymentStatus === 'Paid'),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const source = hasServerFilters && serverOrders !== null ? serverOrders : orders;
    const q = (searchTerm || '').toLowerCase().trim();

    return (source || []).filter(o => {
      if (!o || o.paymentStatus !== 'Paid') return false;

      const matchesSearch =
        !q ||
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.orderNo || '').toLowerCase().includes(q) ||
        (o.invoiceNo || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.name || '').toLowerCase().includes(q) ||
        (o.memberName || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.phone || '').includes(searchTerm) ||
        (o.shippingAddress?.city || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.state || '').toLowerCase().includes(q) ||
        (o.trackingNo || o.trackingNumber || '').toLowerCase().includes(q) ||
        (o.courierName || '').toLowerCase().includes(q) ||
        (o.paymentMethod || '').toLowerCase().includes(q) ||
        String(o.amount || '').includes(q) ||
        String(o.bv || '').includes(q);

      let matchesFilter = true;
      if (unifiedFilter === 'ALL') {
        matchesFilter = true;
      } else if (unifiedFilter === 'STATUS_CONFIRMED') {
        matchesFilter = o.fulfillmentStatus === 'Confirmed';
      } else if (unifiedFilter === 'STATUS_SHIPPED') {
        matchesFilter = o.fulfillmentStatus === 'Shipped';
      } else if (unifiedFilter === 'STATUS_DELIVERED') {
        matchesFilter = o.fulfillmentStatus === 'Delivered';
      } else if (unifiedFilter === 'STATUS_CANCELLED') {
        matchesFilter = o.fulfillmentStatus === 'Cancelled';
      }

      return matchesSearch && matchesFilter;
    });
  }, [orders, serverOrders, hasServerFilters, searchTerm, unifiedFilter]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(start, start + itemsPerPage);
  }, [filteredOrders, currentPage, itemsPerPage]);

  const handleOpenView = async (order: Order) => {
    setViewingOrder(order);
    setIsLoadingDetails(true);
    try {
      const fresh = await getOrderById(order.id ?? order.orderNo ?? order.orderId);
      if (fresh) setViewingOrder(fresh);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleOpenInvoice = async (order: Order) => {
    setInvoiceOrder(order);
    const fresh = await getOrderById(order.id ?? order.orderNo ?? order.orderId);
    if (fresh) setInvoiceOrder(fresh);
  };

  const handleOpenEdit = (order: Order) => {
    const derivedStatus = ((order.status || order.paymentStatus || 'PAID').toUpperCase()) as BackendOrderStatus;
    const validStatus: BackendOrderStatus = ['PENDING', 'PAID', 'CANCELLED', 'FAILED'].includes(derivedStatus)
      ? derivedStatus
      : 'PAID';

    const derivedDispatch = (order.dispatchStatus ||
      (order.fulfillmentStatus === 'Delivered'
        ? 'DELIVERED'
        : order.fulfillmentStatus === 'Shipped'
          ? 'SHIPPED'
          : order.fulfillmentStatus === 'Cancelled'
            ? 'CANCELLED'
            : 'PENDING')).toUpperCase() as BackendDispatchStatus;

    setEditingOrder(order);
    setEditStatus(validStatus);
    setEditDispatchStatus(
      ['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(derivedDispatch)
        ? derivedDispatch
        : 'PENDING'
    );
    setEditTracking(order.trackingNo || order.trackingNumber || '');
    setEditDispatchNotes(order.dispatchNotes || order.courierName || '');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder || isUpdating) return;

    setIsUpdating(true);
    try {
      const ok = await updateOrder(editingOrder.orderId, {
        status: editStatus,
        dispatchStatus: editDispatchStatus,
        trackingNumber: editTracking.trim() || null,
        dispatchNotes: editDispatchNotes.trim() || null
      });
      if (ok) {
        setEditingOrder(null);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleShipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForShipping || isDispatching) return;
    if (!trackingInput.trim()) {
      setTrackingError('AWB / Tracking Number is required.');
      return;
    }
    setTrackingError('');

    setIsDispatching(true);
    setDispatchError(null);
    try {
      const ok = await dispatchOrder(selectedForShipping.orderId, {
        courierName: courierInput,
        trackingNumber: trackingInput.trim() || `TRK${Date.now()}`,
        notes: dispatchNotesInput.trim() || `Dispatched via ${courierInput}`
      });
      if (ok) {
        setSelectedForShipping(null);
        setDispatchNotesInput('');
      } else {
        setDispatchError(
          `Could not dispatch order #${selectedForShipping.orderId}. Please click Refresh to sync live orders or verify the backend server.`
        );
      }
    } catch (err: unknown) {
      setDispatchError(err instanceof Error ? err.message : 'Unexpected error while dispatching order.');
    } finally {
      setIsDispatching(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingOrder || isDeleting) return;
    setIsDeleting(true);
    try {
      const ok = await deleteOrder(deletingOrder.orderId);
      if (ok) {
        setDeletingOrder(null);
      }
    } finally {
      setIsDeleting(false);
    }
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

  const isBusy = isOrdersLoading || isQueryingServer;

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0 max-w-full">
      {/* Orders Table Card (Exact iCampus Neu Syntax) */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Table Header Controls */}
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight flex items-center gap-2">
              <span>{tr('Customer Orders & Invoicing Ledger')}</span>
              {isBusy && <Loader2 className="w-4 h-4 animate-spin text-[#0d9488]" />}
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium mt-0.5">
              {tr('Real-time order fulfillment, tracking numbers, and invoice generation.')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {/* Universal Search (Left) */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={tr('Search orders, invoice, customer, tracking...')}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 transition-all shadow-xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Single Unified All-in-One Filter (Right) */}
            <CustomSelect
              value={unifiedFilter}
              onChange={(val) => {
                setUnifiedFilter(val);
                setCurrentPage(1);
              }}
              title="Filter Orders by Fulfillment Status"
              className="w-full sm:w-auto sm:min-w-[200px]"
              options={[
                { value: 'ALL', label: `${tr('All Orders')} (${paidOrders.length})` },
                { value: 'STATUS_CONFIRMED', label: tr('Confirmed (Pending Dispatch)') },
                { value: 'STATUS_SHIPPED', label: tr('Shipped in Transit') },
                { value: 'STATUS_DELIVERED', label: tr('Delivered') },
                { value: 'STATUS_CANCELLED', label: tr('Cancelled') }
              ]}
            />
          </div>
        </div>

        {/* Orders Table Container (Sliding Table) */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm bg-white overflow-hidden w-full min-w-0 max-w-full">
          <div
            ref={tableContainerRef}
            className="table-responsive-sliding w-full min-w-0"
            style={{
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              display: 'block'
            }}
          >
            <table className="admin-table w-full min-w-[980px]">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="w-12 text-center whitespace-nowrap">{tr('SR. NO')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Order ID')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Date')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Name')}</th>
                  <th className="min-w-[210px] text-center whitespace-nowrap">{tr('Ordered Products')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Amount')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Payment Status')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Order Status')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Invoice')}</th>
                  <th className="text-center whitespace-nowrap">{tr('Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {paginatedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-charcoal-400">
                      <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                      <p className="font-semibold text-charcoal-600">{tr('No orders found matching criteria')}</p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">{tr('Try clearing search or filter options')}</p>
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map((order, idx) => {
                    const rowOrderId = order.orderId?.trim()
                      ? order.orderId
                      : String((currentPage - 1) * itemsPerPage + idx + 1);
                    return (
                      <tr key={order.orderId || order.id || idx} className="hover:bg-slate-50/70 transition-colors">
                        {/* Sr No */}
                        <td className="py-3 px-2 text-center font-mono text-charcoal-500 text-[11px] whitespace-nowrap">
                          {(currentPage - 1) * itemsPerPage + idx + 1}
                        </td>

                        {/* Order ID (or 1, 2, 3, 4 fallback) */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenView(order)}
                            className="font-mono text-[11px] font-bold text-slate-900 hover:text-[#0d9488] bg-slate-100 hover:bg-teal-50 px-2 py-0.5 rounded border border-slate-200 hover:border-teal-200 transition-colors cursor-pointer"
                            title="View Full Order Details"
                          >
                            {rowOrderId}
                          </button>
                        </td>

                        {/* Date */}
                        <td className="py-3 px-3 whitespace-nowrap text-xs font-medium text-slate-700">
                          {order.date || 'Today'}
                        </td>

                        {/* Name */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <p className="font-bold text-slate-900 text-xs">
                            {order.shippingAddress?.name || order.memberName || 'Direct Customer'}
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
                            {tr(order.paymentStatus)}
                          </span>
                        </td>

                        {/* Order Status */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                              order.fulfillmentStatus
                            )}`}
                          >
                            {tr(order.fulfillmentStatus)}
                          </span>
                        </td>

                        {/* Invoice */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenInvoice(order)}
                            className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer inline-flex items-center gap-1 shadow-xs transition-all"
                            title="Generate Invoice"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                            <span>{tr('Invoice')}</span>
                          </button>
                        </td>

                        {/* Action (Edit and Delete only) */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(order)}
                              className="p-1.5 rounded-xl text-slate-600 hover:text-indigo-700 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 cursor-pointer shadow-xs transition-all"
                              title="Edit Order Status & Tracking"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingOrder(order)}
                              className="p-1.5 rounded-xl text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer shadow-xs transition-all"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

      {/* View Single Order Details Modal (GET /api/admin/orders/:id) */}
      {viewingOrder && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => setViewingOrder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-start justify-between pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-black text-slate-900">
                    Order #{viewingOrder.orderId}
                  </h3>
                  {viewingOrder.orderType && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-teal-50 text-[#04433d] border border-teal-200">
                      {viewingOrder.orderType}
                    </span>
                  )}
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadge(viewingOrder.fulfillmentStatus)}`}>
                    {viewingOrder.fulfillmentStatus}
                  </span>
                  {isLoadingDetails && <Loader2 className="w-4 h-4 animate-spin text-[#0d9488]" />}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Invoice: <span className="font-mono font-semibold text-slate-700">{viewingOrder.invoiceNo}</span> • Placed: {viewingOrder.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrder(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0d9488]" /> Customer & Shipping Address
                  </p>
                  <p className="font-bold text-slate-900">{viewingOrder.shippingAddress?.name || viewingOrder.memberName}</p>
                  {viewingOrder.memberId && (
                    <p className="text-slate-500">Member ID: <span className="font-mono font-semibold text-slate-700">{viewingOrder.memberId}</span></p>
                  )}
                  <p className="text-slate-600">{viewingOrder.shippingAddress?.phone || 'N/A'}</p>
                  <p className="text-slate-600 leading-relaxed">
                    {[
                      viewingOrder.shippingAddress?.address,
                      viewingOrder.shippingAddress?.city,
                      viewingOrder.shippingAddress?.state,
                      viewingOrder.shippingAddress?.pincode
                    ].filter(Boolean).join(', ')}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#0d9488]" /> Payment & Logistics
                  </p>
                  <p className="text-slate-600">
                    Method: <strong className="text-slate-900">{viewingOrder.paymentMethod}</strong> ({viewingOrder.paymentStatus})
                  </p>
                  <p className="text-slate-600">
                    Courier: <strong className="text-slate-900">{viewingOrder.courierName || viewingOrder.dispatchNotes || 'Not assigned'}</strong>
                  </p>
                  <p className="text-slate-600">
                    Tracking No: <span className="font-mono font-semibold text-slate-900">{viewingOrder.trackingNo || viewingOrder.trackingNumber || 'Pending'}</span>
                  </p>
                </div>
              </div>

              {/* Line Items */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 font-bold text-slate-800 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#0d9488]" /> Order Line Items ({viewingOrder.items.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {viewingOrder.items.map((item, i) => (
                    <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-500">Qty: {item.quantity} • BV: {item.bv * item.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-600">GST: <strong>0%</strong></span>
                  <span className="text-sm font-black text-slate-900">
                    Total: ₹{viewingOrder.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-end gap-2.5 pt-4 mt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  const o = viewingOrder;
                  setViewingOrder(null);
                  handleOpenEdit(o);
                }}
                className="px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl cursor-pointer"
              >
                Edit Status
              </button>
              <button
                type="button"
                onClick={() => {
                  const o = viewingOrder;
                  setViewingOrder(null);
                  setInvoiceOrder(o);
                }}
                className="px-4 py-2 text-xs font-bold bg-[#04433d] hover:bg-[#065f56] text-white rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                View Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal (PUT /api/admin/orders/:id) */}
      {editingOrder && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => !isUpdating && setEditingOrder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                Update Order #{editingOrder.orderId}
              </h3>
              <button
                type="button"
                onClick={() => !isUpdating && setEditingOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Customer: <strong>{editingOrder.shippingAddress?.name || editingOrder.memberName}</strong>
            </p>

            <form onSubmit={handleEditSubmit} noValidate className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Order Payment Status:')}</label>
                  <CustomSelect
                    value={editStatus}
                    onChange={(val) => setEditStatus(val as BackendOrderStatus)}
                    align="left"
                    className="w-full"
                    buttonClassName="!rounded-xl !py-2 !px-3 !text-xs !font-semibold !bg-slate-50 !border-slate-200"
                    menuClassName="!w-full !max-w-none"
                    options={[
                      { value: 'PENDING', label: tr('Pending') },
                      { value: 'PAID', label: tr('Paid') },
                      { value: 'CANCELLED', label: tr('Cancelled') },
                      { value: 'FAILED', label: tr('Failed') }
                    ]}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Dispatch Status:')}</label>
                  <CustomSelect
                    value={editDispatchStatus}
                    onChange={(val) => setEditDispatchStatus(val as BackendDispatchStatus)}
                    align="left"
                    className="w-full"
                    buttonClassName="!rounded-xl !py-2 !px-3 !text-xs !font-semibold !bg-slate-50 !border-slate-200"
                    menuClassName="!w-full !max-w-none"
                    options={[
                      { value: 'PENDING', label: tr('Confirmed') },
                      { value: 'SHIPPED', label: tr('Shipped') },
                      { value: 'DELIVERED', label: tr('Delivered') },
                      { value: 'CANCELLED', label: tr('Cancelled') }
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Tracking Number:')}</label>
                <input
                  type="text"
                  value={editTracking}
                  onChange={(e) => setEditTracking(e.target.value)}
                  placeholder={tr('Optional tracking number')}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0d9488]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{tr('Courier / Dispatch Notes:')}</label>
                <input
                  type="text"
                  value={editDispatchNotes}
                  onChange={(e) => setEditDispatchNotes(e.target.value)}
                  placeholder={tr('e.g., DTDC Express or special handling notes')}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0d9488]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  disabled={isUpdating}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {tr('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isUpdating ? tr('Saving...') : tr('Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispatch Modal (PATCH /api/admin/orders/:id/dispatch) */}
      {selectedForShipping && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => {
            if (!isDispatching) {
              setSelectedForShipping(null);
              setDispatchError(null);
              setTrackingError('');
            }
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0d9488]" />
              Dispatch Order #{selectedForShipping.orderId}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Customer: <strong>{selectedForShipping.shippingAddress.name}</strong> ({selectedForShipping.shippingAddress.city || 'India'})
            </p>

            {dispatchError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{dispatchError}</span>
              </div>
            )}

            <form onSubmit={handleShipSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Courier Partner Name:
                </label>
                <CustomSelect
                  value={courierInput}
                  onChange={(val) => setCourierInput(val)}
                  align="left"
                  className="w-full"
                  buttonClassName="!rounded-xl !py-2 !px-3 !text-sm !font-medium !bg-slate-50 !border-slate-200"
                  menuClassName="!w-full !max-w-none"
                  options={[
                    { value: 'DTDC Express', label: 'DTDC Express Logistics' },
                    { value: 'Delhivery Surface', label: 'Delhivery Surface' },
                    { value: 'BlueDart Express', label: 'BlueDart Express Air' },
                    { value: 'India Post Speed Post', label: 'India Post Speed Post' }
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  AWB / Tracking Number:
                </label>
                <input
                  type="text"
                  value={trackingInput}
                  onChange={e => { setTrackingInput(e.target.value); setTrackingError(''); }}
                  placeholder="Enter tracking number"
                  className={`w-full px-3 py-2 text-sm font-mono border rounded-xl focus:outline-hidden focus:border-[#0d9488] ${trackingError ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200 bg-slate-50'}`}
                />
                {trackingError && <p className="text-[11px] font-semibold text-rose-600 mt-1">{trackingError}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Dispatch Notes (Optional):
                </label>
                <input
                  type="text"
                  value={dispatchNotesInput}
                  onChange={e => setDispatchNotesInput(e.target.value)}
                  placeholder="Courier pickup or package remarks"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0d9488]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedForShipping(null);
                    setDispatchError(null);
                  }}
                  disabled={isDispatching}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDispatching}
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isDispatching ? 'Dispatching...' : 'Confirm Shipment & Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Order Confirmation Card (DELETE /api/admin/orders/:id) */}
      {deletingOrder && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => !isDeleting && setDeletingOrder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-slate-900">Delete Order #{deletingOrder.orderId}?</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              This will permanently remove the order and its line items from the database. This action cannot be undone.
            </p>
            <div className="flex items-center gap-3 pt-5">
              <button
                type="button"
                onClick={() => setDeletingOrder(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
