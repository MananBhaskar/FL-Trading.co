'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  Boxes,
  Loader2,
  AlertTriangle,
  X
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProductItem } from '../types';
import { productService } from '../services/productService';
import { TablePagination } from './TablePagination';
import { validateProductFields } from '../utils/validation';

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
    isApiConnected,
    t
  } = useAdmin();

  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollLeft = 0;
    }
  }, [currentPage]);

  // Async action loading indicators
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);
  const [isUploadingEditImage, setIsUploadingEditImage] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<ProductItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProductToDelete(null);
      }
    };
    if (productToDelete) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [productToDelete]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return products.filter((p) => {
      return (
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.tagline || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        String(p.price || '').includes(q) ||
        String(p.bv || '').includes(q) ||
        String(p.id || '').toLowerCase().includes(q)
      );
    });
  }, [products, searchTerm]);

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
  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const errors = validateProductFields(
      {
        name: editingProduct.name,
        price: Number(editingProduct.price),
        mrp: Number(editingProduct.mrp),
        bv: Number(editingProduct.bv),
        packCount: Number(editingProduct.packCount),
        padCount: Number(editingProduct.padCount),
        stockQuantity: Number(editingProduct.stockQuantity),
      },
      t
    );
    if (!editingProduct.image?.trim()) {
      errors.image = t('val.productImageReq');
    }
    if (Object.keys(errors).length > 0) {
      setEditFieldErrors(errors);
      return;
    }
    setEditFieldErrors({});
    setEditError(null);
    setIsSavingEdit(true);
    try {
      await updateProduct(editingProduct.id, {
        ...editingProduct,
        name: editingProduct.name.trim(),
        tagline: (editingProduct.tagline || '').trim(),
        retailMargin: Math.max(0, Number(editingProduct.mrp) - Number(editingProduct.price)),
      });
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

  const handleDelete = (prod: ProductItem) => {
    setProductToDelete(prod);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#0d9488]" />
              {t('products.title')}
            </h2>
            {isApiConnected && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live API Synced
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              if (onOpenProductModal) onOpenProductModal();
              else setCurrentTab('create-product');
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('products.addNew')}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">{t('products.totalSkus')}</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{products.length} Products</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-bold">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">{t('products.inStock')}</span>
            <p className="text-xl font-black text-emerald-700 mt-0.5">{inStockCount} Active</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">{t('products.inventoryUnits')}</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{totalUnits.toLocaleString('en-IN')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Products Table Card (Exact iCampusPro Table Design & Neu Syntax) */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        {/* Table Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base font-black text-charcoal-900 tracking-tight">
              Product Catalog & Inventory
            </h3>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
            {/* Universal Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search products, category, price..."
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
          </div>
        </div>

        {/* Table Container */}
        <div className="rounded-[10px] border border-slate-200/80 shadow-sm overflow-hidden bg-white w-full min-w-0 max-w-full">
          <div ref={tableContainerRef} className="table-responsive-sliding w-full min-w-0">
            <table className="admin-table w-full min-w-[700px]">
              <thead className="bg-[#04433d] text-white uppercase text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="w-8 text-center whitespace-nowrap">#</th>
                  <th className="w-[35%] text-center whitespace-nowrap">Product Details</th>
                  <th className="w-[14%] text-center whitespace-nowrap">Category</th>
                  <th className="text-center w-[12%] whitespace-nowrap">DP Price</th>
                  <th className="text-center w-[12%] whitespace-nowrap">MRP</th>
                  <th className="w-[15%] text-center whitespace-nowrap">Pack & Specs</th>
                  <th className="text-center w-[12%] whitespace-nowrap">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-charcoal-300/20 font-medium text-xs">
                {isProductsLoading ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-charcoal-400">
                      <Loader2 className="w-8 h-8 mx-auto mb-2 text-[#0d9488] animate-spin" />
                      <p className="font-bold text-charcoal-700">Connecting to Backend Products API...</p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">Fetching latest catalog records from /api/member/products</p>
                    </td>
                  </tr>
                ) : paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-charcoal-400">
                      <Package className="w-8 h-8 mx-auto mb-2 text-charcoal-300" />
                      <p className="font-semibold text-charcoal-600">No products found matching criteria</p>
                      <p className="text-[11px] text-charcoal-400 mt-0.5">Try clearing your search or category filters</p>
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((prod, idx) => {
                    const itemIndex = (currentPage - 1) * itemsPerPage + idx + 1;

                    return (
                      <tr
                        key={prod.id}
                        className="hover:bg-white/60 transition-colors"
                      >
                        {/* Index */}
                        <td className="py-2 px-1 text-center font-mono text-charcoal-500 text-[11px]">
                          {itemIndex}
                        </td>

                        {/* Product Details */}
                        <td className="py-2 px-2 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-charcoal-100/70 border border-charcoal-200/50 flex items-center justify-center p-0.5 shrink-0 overflow-hidden shadow-2xs">
                              {prod.image ? (
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="w-full h-full object-contain rounded"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                    const parent = (e.target as HTMLElement).parentElement;
                                    const fallback = parent?.querySelector('.fallback-pkg-icon');
                                    if (fallback) fallback.classList.remove('hidden');
                                  }}
                                />
                              ) : null}
                              <Package
                                className={`w-4 h-4 text-teal-600 fallback-pkg-icon ${prod.image ? 'hidden' : 'block'
                                  }`}
                              />
                            </div>

                            <div className="min-w-0 max-w-[230px] text-left">
                              <div className="flex items-center gap-1 flex-wrap">
                                <h4 className="font-bold text-charcoal-900 text-xs truncate">
                                  {prod.name}
                                </h4>
                                {prod.isStarterKit && (
                                  <span className="bg-amber-400 text-slate-950 font-black text-[8px] uppercase px-1 py-0.2 rounded shadow-2xs shrink-0">
                                    Kit
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-charcoal-500 font-medium truncate">
                                {prod.size ? `${prod.size} • ${prod.packCount} Pack` : prod.tagline}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-2 px-1.5 text-center whitespace-nowrap">
                          <span className="text-[10px] font-bold text-charcoal-700 bg-charcoal-100 px-2 py-0.5 rounded-full border border-charcoal-200/50">
                            {prod.category}
                          </span>
                        </td>

                        {/* DP Price */}
                        <td className="py-2 px-1.5 text-center font-black text-charcoal-900 text-xs whitespace-nowrap">
                          ₹{prod.price}
                        </td>

                        {/* MRP */}
                        <td className="py-2 px-1.5 text-center text-charcoal-400 whitespace-nowrap line-through text-[11px]">
                          ₹{prod.mrp}
                        </td>

                        {/* Pack & Specs */}
                        <td className="py-2 px-1.5 text-center whitespace-nowrap">
                          <p className="font-bold text-charcoal-800 text-[11px]">
                            {prod.packCount} Pack <span className="text-charcoal-500 font-normal">({prod.padCount}p)</span>
                          </p>
                          <p className="text-[9px] text-charcoal-400">{prod.size}</p>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-2 px-1.5 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setEditingProduct({ ...prod })}
                              className="px-2 py-1 rounded-xl text-[11px] font-bold text-[#04433d] hover:text-[#0d9488] bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 shadow-xs transition-all"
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
          </div>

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

            <form onSubmit={handleEditSubmit} noValidate className="mt-4 space-y-4">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Product Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => {
                    setEditError(null);
                    setEditFieldErrors((prev) => ({ ...prev, name: '' }));
                    setEditingProduct({ ...editingProduct, name: e.target.value });
                  }}
                  placeholder="e.g. Skyfee™ Fresher Activation Starter Kit"
                  className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:border-[#0d9488] ${
                    editFieldErrors.name ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200'
                  }`}
                  required
                />
                {editFieldErrors.name && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.name}</p>
                )}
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
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Product Image <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="w-16 h-16 bg-white rounded-lg border border-slate-200 flex items-center justify-center p-1 overflow-hidden shrink-0">
                    <img
                      src={editingProduct.image || '/skyfee-product.jpg'}
                      alt={editingProduct.name}
                      onError={(e) => {
                        e.currentTarget.src = '/skyfee-product.jpg';
                      }}
                      className="w-full h-full object-contain rounded"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-700">Change product photo</p>
                    <p className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</p>
                    <label className={`inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-bold text-teal-700 bg-white px-2.5 py-1 rounded-lg border border-teal-300 hover:bg-teal-50 shadow-2xs transition-colors ${isUploadingEditImage ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}>
                      {isUploadingEditImage && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>{isUploadingEditImage ? 'Uploading Photo...' : 'Upload New Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingEditImage}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              setEditError('Image size must be less than 5MB.');
                              return;
                            }
                            setEditError(null);
                            setIsUploadingEditImage(true);
                            try {
                              const uploadRes = await productService.uploadProductImage(file);
                              if (uploadRes.success && uploadRes.url) {
                                setEditingProduct({
                                  ...editingProduct,
                                  image: uploadRes.url
                                });
                              } else {
                                setEditError(uploadRes.error || 'Failed to upload product image.');
                              }
                            } finally {
                              setIsUploadingEditImage(false);
                            }
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                {editFieldErrors.image && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.image}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Distributor Price (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.price}
                    onChange={(e) => {
                      setEditError(null);
                      setEditFieldErrors((prev) => ({ ...prev, price: '', mrp: '' }));
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value)
                      });
                    }}
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:border-[#0d9488] ${
                      editFieldErrors.price ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200'
                    }`}
                    required
                  />
                  {editFieldErrors.price && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.price}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Customer MRP (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.mrp}
                    onChange={(e) => {
                      setEditError(null);
                      setEditFieldErrors((prev) => ({ ...prev, mrp: '' }));
                      setEditingProduct({
                        ...editingProduct,
                        mrp: Number(e.target.value)
                      });
                    }}
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:border-[#0d9488] ${
                      editFieldErrors.mrp || Number(editingProduct.mrp) < Number(editingProduct.price)
                        ? 'border-rose-400 bg-rose-50/40'
                        : 'border-slate-200'
                    }`}
                    required
                  />
                  {editFieldErrors.mrp ? (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1">{editFieldErrors.mrp}</p>
                  ) : (
                    <p className="text-[10px] text-slate-400 mt-1">
                      {Number(editingProduct.mrp) < Number(editingProduct.price) ? (
                        <span className="text-rose-600 font-semibold">{t('val.mrpGtePrice')}</span>
                      ) : (
                        `Margin: ₹${Math.max(0, Number(editingProduct.mrp) - Number(editingProduct.price))}`
                      )}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="text-xs font-bold text-slate-700 block mb-1">Total Packs:</label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.packCount}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        packCount: Math.max(1, Number(e.target.value) || 1)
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

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Pad Size / Dimension:</label>
                <select
                  value={editingProduct.size || 'XL with Wings (290mm)'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      size: e.target.value
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488]"
                >
                  <option value="XL with Wings (290mm)">XL with Wings (290mm)</option>
                  <option value="XXL Overnight with Wings (320mm)">XXL Overnight with Wings (320mm)</option>
                  <option value="Ultra Heavy Flow (350mm)">Ultra Heavy Flow (350mm)</option>
                  <option value="Regular Day Flow (240mm)">Regular Day Flow (240mm)</option>
                  <option value="Panty Liners (155mm)">Panty Liners (155mm)</option>
                </select>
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
                  disabled={isSavingEdit || isUploadingEditImage}
                  className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {(isSavingEdit || isUploadingEditImage) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {isUploadingEditImage
                      ? 'Uploading Photo...'
                      : isSavingEdit
                        ? 'Saving to Server...'
                        : 'Save Changes'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Product Confirmation Card Modal */}
      {productToDelete && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in-50"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingId) setProductToDelete(null);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in zoom-in-95 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Close */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">Delete Product</h3>
              </div>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setProductToDelete(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors disabled:opacity-50"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="mt-4 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
                <Trash2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-black text-slate-900">Are you sure you want to remove this product?</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Product <strong className="text-slate-900">&ldquo;{productToDelete.name}&rdquo;</strong> will be permanently removed from the catalog and database. This action cannot be undone.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-5">
                <button
                  type="button"
                  disabled={Boolean(deletingId)}
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={Boolean(deletingId)}
                  onClick={async () => {
                    setDeletingId(productToDelete.id);
                    try {
                      await deleteProduct(productToDelete.id);
                      setProductToDelete(null);
                    } finally {
                      setDeletingId(null);
                    }
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 border border-rose-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {deletingId ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirm Delete</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
