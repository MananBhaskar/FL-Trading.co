'use client';

import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  Boxes,
  Zap,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProductItem } from '../types';
import { TablePagination } from './TablePagination';

interface ProductsViewProps {
  onOpenProductModal?: () => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({ onOpenProductModal }) => {
  const {
    products,
    toggleProductStock,
    updateProduct,
    deleteProduct,
    setCurrentTab,
    isProductsLoading,
    refreshProducts,
    isApiConnected
  } = useAdmin();

  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);

  // Async action loading indicators
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tagline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;

      const matchesStock =
        stockFilter === 'All'
          ? true
          : stockFilter === 'In Stock'
          ? p.inStock
          : !p.inStock;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchTerm, selectedCategory, stockFilter]);

  // Paginated products
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Quick stats
  const totalUnits = useMemo(
    () => products.reduce((acc, p) => acc + (p.stockQuantity || 0), 0),
    [products]
  );
  const totalCatalogBV = useMemo(
    () => products.reduce((acc, p) => acc + (p.bv || 0), 0),
    [products]
  );
  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSavingEdit(true);
    try {
      await updateProduct(editingProduct.id, editingProduct);
      setEditingProduct(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleStock = async (prodId: string) => {
    setTogglingId(prodId);
    try {
      await toggleProductStock(prodId);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (prod: ProductItem) => {
    if (!confirm(`Are you sure you want to remove "${prod.name}" from catalog and database?`)) return;
    setDeletingId(prod.id);
    try {
      await deleteProduct(prod.id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshProducts();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#0d9488]" />
              Product Catalog & Inventory
            </h2>
            {isApiConnected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live API Synced
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Local Ledger Mode
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin ledger for distributor pricing (DP), customer MRP, Business Volume (BV), and warehouse stock.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing || isProductsLoading}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
            title="Fetch latest products from backend API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isProductsLoading ? 'animate-spin text-teal-600' : ''}`} />
            <span>{isRefreshing || isProductsLoading ? 'Syncing...' : 'Sync APIs'}</span>
          </button>

          <button
            onClick={() => {
              if (onOpenProductModal) onOpenProductModal();
              else setCurrentTab('create-product');
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total SKUs</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{products.length} Products</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-bold">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">In Stock</span>
            <p className="text-xl font-black text-emerald-700 mt-0.5">{inStockCount} Active</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Inventory Units</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{totalUnits.toLocaleString('en-IN')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-purple-600 uppercase">Catalog BV Pool</span>
            <p className="text-xl font-black text-purple-700 mt-0.5">+{totalCatalogBV} BV</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center font-bold">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Products Table Card (Exact iCampusPro Table Design & Neu Syntax) */}
      <div className="neu-card p-6 space-y-4">
        {/* Table Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Product Catalog & Inventory
            </h3>
            <p className="text-[11px] text-charcoal-500 font-medium">
              Admin ledger for distributor pricing (DP), customer MRP, Business Volume (BV), and warehouse stock.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-48 sm:w-64 pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 transition-all shadow-xs"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            {/* Stock Filter */}
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0d9488] transition-all shadow-xs cursor-pointer"
            >
              <option value="All">All Stock</option>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <table className="admin-table">
            <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="p-4 w-12 text-center">#</th>
                <th className="p-4 min-w-[280px]">Product Details</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-right">DP Price</th>
                <th className="p-4 text-right">MRP</th>
                <th className="p-4 text-right">Retail Margin</th>
                <th className="p-4 text-center">BV Points</th>
                <th className="p-4">Pack & Specs</th>
                <th className="p-4 text-center">Stock Status</th>
                <th className="p-4 text-center w-28">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
              {isProductsLoading ? (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-charcoal-400">
                    <Loader2 className="w-8 h-8 mx-auto mb-2 text-[#0d9488] animate-spin" />
                    <p className="font-bold text-charcoal-700">Connecting to Backend Products API...</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">Fetching latest catalog records from /api/member/products</p>
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-charcoal-400">
                    <Package className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                    <p className="font-semibold text-charcoal-600">No products found matching criteria</p>
                    <p className="text-[11px] text-charcoal-400 mt-0.5">Try clearing your search or category filters</p>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((prod, idx) => {
                  const retailMargin = Math.max(0, prod.mrp - prod.price);
                  const marginPercent = prod.mrp > 0 ? Math.round((retailMargin / prod.mrp) * 100) : 0;
                  const itemIndex = (currentPage - 1) * itemsPerPage + idx + 1;

                  return (
                    <tr
                      key={prod.id}
                      className="hover:bg-white/60 transition-colors"
                    >
                      {/* Index */}
                      <td className="p-4 text-center font-mono text-charcoal-500 text-xs">
                        {itemIndex}
                      </td>

                      {/* Product Details */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-charcoal-100/70 border border-charcoal-200/50 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-2xs">
                            {prod.image ? (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-contain rounded-lg"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                  const parent = (e.target as HTMLElement).parentElement;
                                  const fallback = parent?.querySelector('.fallback-pkg-icon');
                                  if (fallback) fallback.classList.remove('hidden');
                                }}
                              />
                            ) : null}
                            <Package
                              className={`w-5 h-5 text-teal-600 fallback-pkg-icon ${
                                prod.image ? 'hidden' : 'block'
                              }`}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-bold text-charcoal-900 text-xs truncate">
                                {prod.name}
                              </h4>
                              {prod.isStarterKit && (
                                <span className="bg-amber-400 text-slate-950 font-black text-[9px] uppercase px-1.5 py-0.2 rounded shadow-2xs shrink-0">
                                  Starter Kit
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-charcoal-500 font-medium truncate mt-0.5">
                              {prod.tagline}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2.5 py-0.5 rounded-full border border-charcoal-200/50">
                          {prod.category}
                        </span>
                      </td>

                      {/* DP Price */}
                      <td className="p-4 text-right font-black text-charcoal-900 text-sm whitespace-nowrap">
                        ₹{prod.price}
                      </td>

                      {/* MRP */}
                      <td className="p-4 text-right text-charcoal-400 whitespace-nowrap line-through">
                        ₹{prod.mrp}
                      </td>

                      {/* Retail Margin */}
                      <td className="p-4 text-right whitespace-nowrap">
                        <span className="font-bold text-emerald-700">₹{retailMargin}</span>
                        <span className="text-[10px] text-emerald-600 ml-1 font-semibold">({marginPercent}%)</span>
                      </td>

                      {/* BV Points */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <span className="font-black text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 text-xs">
                          +{prod.bv} BV
                        </span>
                      </td>

                      {/* Pack & Specs */}
                      <td className="p-4 whitespace-nowrap">
                        <p className="font-bold text-charcoal-800">
                          {prod.packCount} Pack <span className="text-charcoal-500 font-normal">({prod.padCount} Pads)</span>
                        </p>
                        <p className="text-[10px] text-charcoal-400 mt-0.5">{prod.size}</p>
                      </td>

                      {/* Stock Status & Quick Toggle */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStock(prod.id)}
                          disabled={togglingId === prod.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border transition-all cursor-pointer disabled:opacity-60 ${
                            prod.inStock
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200/70'
                              : 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200/70'
                          }`}
                          title="Click to toggle availability via API"
                        >
                          {togglingId === prod.id ? (
                            <Loader2 className="w-2.5 h-2.5 animate-spin" />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                prod.inStock ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                          )}
                          <span>
                            {togglingId === prod.id
                              ? 'Updating...'
                              : prod.inStock
                              ? `${prod.stockQuantity} in Stock`
                              : 'Out of Stock'}
                          </span>
                        </button>
                      </td>

                      {/* Action Buttons */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setEditingProduct({ ...prod })}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1.5 shadow-xs transition-all"
                            title="Edit Product Details via API"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          {!prod.isStarterKit && (
                            <button
                              onClick={() => handleDelete(prod)}
                              disabled={deletingId === prod.id}
                              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer flex items-center disabled:opacity-50 shadow-xs transition-all"
                              title="Delete Product from Server"
                            >
                              {deletingId === prod.id ? (
                                <Loader2 className="w-3 h-3 animate-spin text-rose-700" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Table Pagination Component */}
          <TablePagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={filteredProducts.length}
            itemLabel="Catalog Products"
          />
        </div>
      </div>

      {/* Edit Product Modal (Kept for quick inline edits) */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-[#0d9488]" />
              Edit {editingProduct.name}
            </h3>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Product Title:</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Tagline:</label>
                <input
                  type="text"
                  value={editingProduct.tagline}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, tagline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                />
              </div>

              {/* Product Image in Edit Modal */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Product Image</label>
                <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="w-16 h-16 bg-white rounded-lg border border-slate-200 flex items-center justify-center p-1 overflow-hidden shrink-0">
                    <img
                      src={editingProduct.image || '/skyfee-product.jpg'}
                      alt={editingProduct.name}
                      className="w-full h-full object-contain rounded"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-700">Change product photo</p>
                    <p className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</p>
                    <label className="inline-block mt-1.5 text-[11px] font-bold text-teal-700 bg-white px-2.5 py-1 rounded-lg border border-teal-300 hover:bg-teal-50 cursor-pointer shadow-2xs transition-colors">
                      Upload New Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              alert('Image size should be less than 5MB');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setEditingProduct({
                                ...editingProduct,
                                image: reader.result as string
                              });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Distributor Price (₹):</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Customer MRP (₹):</label>
                  <input
                    type="number"
                    value={editingProduct.mrp}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        mrp: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-purple-700 block mb-1">BV Points:</label>
                  <input
                    type="number"
                    value={editingProduct.bv}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        bv: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Stock Quantity:</label>
                  <input
                    type="number"
                    value={editingProduct.stockQuantity}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockQuantity: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Pad Count (Total):</label>
                  <input
                    type="number"
                    value={editingProduct.padCount}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        padCount: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSavingEdit ? 'Saving to Server...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
