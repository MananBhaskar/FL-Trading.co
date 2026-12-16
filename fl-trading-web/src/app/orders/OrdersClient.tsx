'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, 
  Package, 
  CheckCircle2, 
  Clock, 
  Truck, 
  FileText, 
  RotateCcw, 
  Eye, 
  Search, 
  X, 
  RefreshCw,
  CreditCard,
  MapPin,
  Calendar,
  Lock,
  ArrowRight
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { orderService } from '@/services/orders';

const InvoiceModal = dynamic(
  () => import('@/components/InvoiceModal').then((mod) => mod.InvoiceModal),
  { ssr: false }
);
import { OrderRecord, OrderSummary } from '@/types/order';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

export default function MyOrdersPage() {
  const router = useRouter();
  const { addToCart, setCurrentPage, showToast, user, accountStatus, starterProduct } = useApp();
  const isInactive = accountStatus !== 'ACTIVE';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ordersList, setOrdersList] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState<OrderSummary>({
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    totalAmountSpent: 0,
    totalBVGenerated: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'PENDING'>('ALL');
  
  // Selected Order for Details Modal
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Selected Order for Invoice View/Print
  const [invoiceOrder, setInvoiceOrder] = useState<any | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await orderService.getOrders(user?.id);
      if (res.success && res.data?.orders) {
        setOrdersList(res.data.orders);
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
      } else {
        setError(extractErrorMessage(res, 'Failed to fetch orders from server.'));
        setOrdersList([]);
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Unable to connect to order service.'));
      setOrdersList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.id]);

  // Orders calculation from live data
  const totalOrdersCount = summary.totalOrders || ordersList.length;
  const completedOrdersCount = summary.completedOrders || ordersList.filter(
    (o) => o.fulfillmentStatus === 'Delivered' || o.paymentStatus === 'Paid'
  ).length;
  const pendingOrdersCount = summary.pendingOrders || ordersList.filter(
    (o) => o.fulfillmentStatus !== 'Delivered' && o.paymentStatus !== 'Paid'
  ).length;

  // Filtered orders list
  const filteredOrders = ordersList.filter((order) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (order.orderId || '').toLowerCase().includes(q) ||
      (order.invoiceNo && order.invoiceNo.toLowerCase().includes(q)) ||
      (order.trackingNo && order.trackingNo.toLowerCase().includes(q)) ||
      order.items?.some((i: any) => (i.name || '').toLowerCase().includes(q));

    const isCompleted = order.fulfillmentStatus === 'Delivered' || order.paymentStatus === 'Paid';
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'COMPLETED' && isCompleted) ||
      (statusFilter === 'PENDING' && !isCompleted);

    return matchesSearch && matchesStatus;
  });

  // Reorder products from previous order
  const handleReorder = async (order: any) => {
    if (isInactive) {
      showToast('Activation Required: Please purchase your ₹1,500 Starter Kit first.', 'warning');
      router.push('/activation');
      return;
    }
    try {
      const apiOrderId = order.id || order.orderId;
      const res = await orderService.reorder(apiOrderId);
      const itemsToReorder = (res.success && res.items) ? res.items : order.items;
      if (!itemsToReorder || itemsToReorder.length === 0) {
        showToast('No items found in this order to reorder.', 'error');
        return;
      }

      itemsToReorder.forEach((item: any) => {
        addToCart(item, item.quantity || 1);
      });

      showToast(`Added items from Order #${order.orderId || apiOrderId} to cart for reorder!`, 'success');
      setCurrentPage('cart');
      router.push('/cart');
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Failed to reorder items'), 'error');
    }
  };

  const handleOpenInvoice = async (order: any) => {
    try {
      const apiOrderId = order.id || order.orderId;
      const res = await orderService.getInvoice(apiOrderId);
      if (res.success && res.data) {
        setInvoiceOrder({
          ...order,
          ...res.data,
          items: Array.isArray(order.items) && order.items.length > 0 ? order.items : res.data.items,
        });
      } else {
        setInvoiceOrder(order);
      }
    } catch {
      setInvoiceOrder(order);
    }
  };

  return (
    <MemberLayout
      title="My Orders"
      subtitle="Check your orders, download bills, or order again anytime."
      allowInactive={true}
    >
      <div className="space-y-8 animate-fadeIn">
        
        {/* Loading State */}
        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-3xl border border-slate-200 p-6 h-28"></div>
              ))}
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 p-8 h-64"></div>
          </div>
        )}

        {/* Error Alert with Retry */}
        {error && (
          <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black text-rose-950">Unable to load order history</p>
              <p className="text-xs text-rose-700">{error}</p>
            </div>
            <button
              onClick={fetchOrders}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm shrink-0"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. ORDER SUMMARY METRIC CARDS                                             */}
        {/* ========================================================================= */}
        {!loading && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                  Total Orders
                </span>
                <strong className="text-3xl font-black text-slate-900 font-mono">
                  {totalOrdersCount}
                </strong>
                <span className="text-[11px] text-slate-400 block font-medium">
                  All orders you placed
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-[#0d9488] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                  Delivered
                </span>
                <strong className="text-3xl font-black text-emerald-700 font-mono">
                  {completedOrdersCount}
                </strong>
                <span className="text-[11px] text-emerald-700 font-medium block">
                  Orders delivered to you
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                  Pending Orders
                </span>
                <strong className="text-3xl font-black text-amber-700 font-mono">
                  {pendingOrdersCount}
                </strong>
                <span className="text-[11px] text-amber-700 font-medium block">
                  Waiting to be packed or shipped
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
            </div>

          </section>
        )}

        {/* ========================================================================= */}
        {/* 2. ORDER HISTORY SEARCH & FILTER BAR                                      */}
        {/* ========================================================================= */}
        {!loading && (
          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  Your Orders &amp; Bills
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  See what you ordered, payment status, delivery updates, and download bills.
                </p>
              </div>

              {/* Search by Order ID or Product Name */}
              <div className="w-full sm:w-72 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search order ID or product..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium focus:bg-white focus:ring-1 focus:ring-[#0d9488] outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-xs">
              {(['ALL', 'COMPLETED', 'PENDING'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-[#04433d] text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab === 'ALL' ? 'All Orders' : tab === 'COMPLETED' ? 'Delivered' : 'Pending'}
                </button>
              ))}
            </div>

            {/* Empty / Inactive State */}
            {isInactive || filteredOrders.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${isInactive ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                  {isInactive ? <Lock className="w-7 h-7" /> : <Package className="w-7 h-7" />}
                </div>
                <h4 className="text-base font-black text-slate-800">
                  {isInactive ? 'Activation Required • No Orders Recorded Yet' : ordersList.length === 0 ? 'No orders placed yet' : 'No matching orders found'}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {isInactive
                    ? `Purchase your official ₹1,500 Starter Package (${starterProduct?.packCount || 6} packs • ${starterProduct?.padCount || 120} sanitary pads) to activate your ID and unlock wholesale distributor repurchase rates.`
                    : ordersList.length === 0
                    ? 'You have not placed any product orders yet. Browse the Member Products catalogue to order your Skyfee™ Starter Kit or monthly repurchases.'
                    : `No orders matched your search query "${searchQuery}".`}
                </p>
                {isInactive ? (
                  <button
                    onClick={() => router.push('/activation')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md cursor-pointer inline-flex items-center gap-2 mt-2"
                  >
                    <span>Order Starter Kit Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : ordersList.length === 0 && (
                  <button
                    onClick={() => {
                      setCurrentPage('products');
                      router.push('/products');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer inline-flex items-center gap-2 mt-2"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#2dd4bf]" />
                    <span>Browse Member Products</span>
                  </button>
                )}
              </div>
            ) : (
              /* Orders List */
              <div className="space-y-4">
                {filteredOrders.map((order, orderIdx) => {
                  const totalQty = order.items?.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0) || 1;
                  const isPaid = order.paymentStatus === 'Paid';
                  const isDelivered = order.fulfillmentStatus === 'Delivered';

                  return (
                    <div
                      key={order.id || order.orderId || `order-${orderIdx}`}
                      className="p-5 sm:p-6 rounded-3xl border border-slate-200/90 bg-white hover:border-[#0d9488]/50 hover:shadow-md transition-all space-y-4"
                    >
                      {/* Top Bar with Order ID, Date and Status Badges */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488] border border-teal-200">
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-mono font-black text-slate-900 text-sm">{order.orderId}</span>
                            <span className="text-[11px] text-slate-400 block font-medium">Order Date: {order.date}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Payment Status */}
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                            isPaid 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            Payment: {order.paymentStatus}
                          </span>

                          {/* Order Status */}
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                            isDelivered 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            Status: {order.fulfillmentStatus}
                          </span>
                        </div>
                      </div>

                      {/* Products Summary, Total Amount & Actions */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        
                        {/* Product Name & Quantity */}
                        <div className="md:col-span-6 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">
                            Items Ordered ({totalQty} {totalQty === 1 ? 'item' : 'items'})
                          </span>
                          <div className="space-y-1">
                            {order.items?.map((item: any, idx: number) => (
                              <div key={idx} className="text-xs text-slate-800 font-bold flex items-center gap-2">
                                <span className="text-[#0d9488] font-mono">{item.quantity || 1} ×</span>
                                <span className="truncate">{item.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Total Amount & Invoice Number */}
                        <div className="md:col-span-3 text-xs space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Paid</span>
                          <strong className="text-lg font-black text-[#04433d] block">
                            ₹{order.amount?.toLocaleString('en-IN')}
                          </strong>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            Bill No: {order.invoiceNo || 'INV-SSH-2024'}
                          </span>
                        </div>

                        {/* Actions: View Details, View/Download Invoice, Reorder */}
                        <div className="md:col-span-3 flex flex-wrap items-center justify-end gap-2 pt-2 md:pt-0">
                          
                          {/* Open Order Details */}
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            title="Open order details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>

                          {/* View/Download Invoice (Inside this specific order) */}
                          <button
                            type="button"
                            onClick={() => handleOpenInvoice(order)}
                            className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#04433d] border border-teal-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            title="View and download GST tax invoice for this purchase"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                            <span>Bill</span>
                          </button>

                          {/* Reorder Products */}
                          <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            className="px-3 py-2 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer transition-all"
                            title="Order these items again"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-[#2dd4bf]" />
                            <span>Order Again</span>
                          </button>

                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </section>
        )}

      </div>

      {/* ========================================================================= */}
      {/* 3. ORDER DETAILS MODAL (VIEW PRODUCTS, PRICES, QUANTITIES & DELIVERY)     */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-[#0d9488]">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Order Details: {selectedOrder.orderId}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">Order Date: {selectedOrder.date}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Purchased Products Breakdown Table */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Purchased Products & Pricing Breakdown
              </span>
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 text-xs">
                <div className="divide-y divide-slate-200">
                  {selectedOrder.items?.map((item: any, idx: number) => {
                    const unitPrice = item.price || (selectedOrder.amount / (item.quantity || 1));
                    const qty = item.quantity || 1;
                    const itemTotal = unitPrice * qty;

                    return (
                      <div key={idx} className="p-3.5 flex items-center justify-between gap-3">
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <strong className="text-slate-900 font-bold block truncate">{item.name}</strong>
                          <span className="text-slate-500 text-[11px] block">
                            Individual Unit Price: <strong className="font-mono text-slate-700">₹{unitPrice.toLocaleString('en-IN')}</strong> × {qty}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <strong className="text-slate-900 font-mono text-sm block">₹{itemTotal.toLocaleString('en-IN')}</strong>
                          {item.bv && <span className="text-emerald-700 font-mono text-[10px]">{item.bv * qty} BV</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Total Pricing & Payment Details */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Amount Paid</span>
                <strong className="text-base font-black text-[#04433d] font-mono block">
                  ₹{selectedOrder.amount?.toLocaleString('en-IN')}
                </strong>
                <span className="text-[10px] text-emerald-700 font-bold">Status: {selectedOrder.paymentStatus}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Payment Method</span>
                <strong className="text-xs font-bold text-slate-800 block truncate">
                  {selectedOrder.paymentMethod || '—'}
                </strong>
                <span className="text-[10px] text-slate-400 font-mono block">Invoice #{selectedOrder.invoiceNo || '—'}</span>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="space-y-1.5 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0d9488]" />
                <span>Delivery Details</span>
              </span>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 space-y-1">
                <strong className="text-slate-900 block font-bold">
                  {selectedOrder.shippingAddress?.name || user?.name || '—'}
                </strong>
                <p className="text-slate-600">
                  {selectedOrder.shippingAddress?.address || 'Address not specified'}
                </p>
                {(selectedOrder.shippingAddress?.city || selectedOrder.shippingAddress?.state || selectedOrder.shippingAddress?.pincode) && (
                  <p className="text-slate-600">
                    {[selectedOrder.shippingAddress?.city, selectedOrder.shippingAddress?.state].filter(Boolean).join(', ')}
                    {selectedOrder.shippingAddress?.pincode ? ` - ${selectedOrder.shippingAddress.pincode}` : ''}
                  </p>
                )}
                <p className="font-mono text-slate-500 text-[11px] pt-0.5">
                  Mobile: {selectedOrder.shippingAddress?.phone || user?.phone || '—'}
                </p>
              </div>
            </div>

            {/* Courier Tracking Status */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
              <Truck className="w-5 h-5 text-[#0d9488] shrink-0" />
              <div>
                <strong>Express Courier Tracking:</strong>
                <span className="font-mono ml-1 font-bold text-slate-900">{selectedOrder.trackingNo || 'Pending Dispatch'}</span>
                <p className="text-[11px] text-teal-700 mt-0.5">
                  Dispatched via DTDC Express logistics with real-time SMS delivery tracking.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  handleOpenInvoice(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#04433d] border border-teal-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0d9488]" />
                <span>View / Download Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleReorder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#04433d] hover:bg-[#065b53] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#2dd4bf]" />
                <span>Reorder Products</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. INVOICE MODAL (VIEW / PRINT / DOWNLOAD TAX INVOICE)                     */}
      {/* ========================================================================= */}
      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}

    </MemberLayout>
  );
}
