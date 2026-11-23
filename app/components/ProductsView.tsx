'use client';

import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Layers,
  Sparkles,
  ShoppingBag,
  Tag,
  UploadCloud,
  Search,
  Filter,
  CheckCircle2,
  Boxes,
  Zap
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ProductItem } from '../types';

interface ProductsViewProps {
  onOpenProductModal?: () => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({ onOpenProductModal }) => {
  const {
    products,
    toggleProductStock,
    updateProduct,
    deleteProduct,
    setCurrentTab
  } = useAdmin();

  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<string>('All');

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

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    updateProduct(editingProduct.id, editingProduct);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-[#0d9488]" />
            Skyfee™ Product Catalog & Inventory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin ledger for distributor pricing (DP), customer MRP, Business Volume (BV), and warehouse stock.
          </p>
        </div>

        <button
          onClick={() => {
            if (onOpenProductModal) onOpenProductModal();
            else setCurrentTab('create-product');
          }}
          className="flex items-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Skyfee Product</span>
        </button>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total SKUs</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{products.length} Products</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-bold">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">In Stock</span>
            <p className="text-xl font-black text-emerald-700 mt-0.5">{inStockCount} Active</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Inventory Units</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">{totalUnits.toLocaleString('en-IN')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-purple-600 uppercase">Catalog BV Pool</span>
            <p className="text-xl font-black text-purple-700 mt-0.5">+{totalCatalogBV} BV</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center font-bold">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products by title, tagline, or specs..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:bg-white outline-none transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-slate-700 font-medium cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-slate-700 font-medium cursor-pointer"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock Only</option>
              <option value="Out of Stock">Out of Stock Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table Container */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 border-b-2 border-slate-300 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                <th className="py-3.5 px-3 w-12 text-center border-r border-slate-300">#</th>
                <th className="py-3.5 px-4 min-w-[280px] border-r border-slate-300">Product Details</th>
                <th className="py-3.5 px-3 border-r border-slate-300">Category</th>
                <th className="py-3.5 px-3 text-right border-r border-slate-300">DP Price</th>
                <th className="py-3.5 px-3 text-right border-r border-slate-300">MRP</th>
                <th className="py-3.5 px-3 text-right border-r border-slate-300">Retail Margin</th>
                <th className="py-3.5 px-3 text-center border-r border-slate-300">BV Points</th>
                <th className="py-3.5 px-3 border-r border-slate-300">Pack & Specs</th>
                <th className="py-3.5 px-3 text-center border-r border-slate-300">Stock Status</th>
                <th className="py-3.5 px-3 text-center w-24 border-r border-slate-300">Actions</th>
              </tr>
            </thead>

            <tbody className="text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-600">No products found matching criteria</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Try clearing your search or category filters</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod, idx) => {
                  const retailMargin = Math.max(0, prod.mrp - prod.price);
                  const marginPercent = prod.mrp > 0 ? Math.round((retailMargin / prod.mrp) * 100) : 0;

                  return (
                    <tr
                      key={prod.id}
                      className="border-b border-slate-300 hover:bg-teal-50/40 even:bg-slate-50/50 transition-colors group"
                    >
                      {/* Index */}
                      <td className="py-3 px-3 text-center font-mono text-slate-500 text-xs border-r border-slate-300">
                        {idx + 1}
                      </td>

                      {/* Product Info (Thumbnail + Name + Tagline + Starter Kit Badge) */}
                      <td className="py-3 px-4 border-r border-slate-300">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-2xs">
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
                              className={`w-5 h-5 text-[#0d9488] fallback-pkg-icon ${
                                prod.image ? 'hidden' : 'block'
                              }`}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-extrabold text-slate-900 text-xs truncate group-hover:text-teal-800 transition-colors">
                                {prod.name}
                              </h4>
                              {prod.isStarterKit && (
                                <span className="bg-amber-400 text-slate-950 font-black text-[9px] uppercase px-1.5 py-0.2 rounded shadow-2xs shrink-0">
                                  Starter Kit
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {prod.tagline}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 whitespace-nowrap border-r border-slate-300">
                        <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                          {prod.category}
                        </span>
                      </td>

                      {/* DP Price */}
                      <td className="py-3 px-3 text-right font-black text-slate-900 whitespace-nowrap border-r border-slate-300">
                        ₹{prod.price}
                      </td>

                      {/* MRP */}
                      <td className="py-3 px-3 text-right text-slate-500 whitespace-nowrap line-through border-r border-slate-300">
                        ₹{prod.mrp}
                      </td>

                      {/* Retail Margin */}
                      <td className="py-3 px-3 text-right whitespace-nowrap border-r border-slate-300">
                        <span className="font-bold text-emerald-700">₹{retailMargin}</span>
                        <span className="text-[10px] text-emerald-600 ml-1 font-semibold">({marginPercent}%)</span>
                      </td>

                      {/* BV Points */}
                      <td className="py-3 px-3 text-center whitespace-nowrap border-r border-slate-300">
                        <span className="font-black text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 text-xs">
                          +{prod.bv} BV
                        </span>
                      </td>

                      {/* Pack & Specs */}
                      <td className="py-3 px-3 whitespace-nowrap border-r border-slate-300">
                        <p className="font-bold text-slate-800">
                          {prod.packCount} Pack <span className="text-slate-500 font-normal">({prod.padCount} Pads)</span>
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{prod.size}</p>
                      </td>

                      {/* Stock Status & Quick Toggle */}
                      <td className="py-3 px-3 text-center whitespace-nowrap border-r border-slate-300">
                        <button
                          onClick={() => toggleProductStock(prod.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            prod.inStock
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                          }`}
                          title="Click to toggle availability"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              prod.inStock ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          <span>
                            {prod.inStock ? `${prod.stockQuantity} in Stock` : 'Out of Stock'}
                          </span>
                        </button>
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-3 text-center whitespace-nowrap border-r border-slate-300">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setEditingProduct({ ...prod })}
                            className="p-1.5 text-slate-600 hover:text-[#0d9488] hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-300 transition-colors cursor-pointer"
                            title="Edit Product Details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {!prod.isStarterKit && (
                            <button
                              onClick={() => {
                                if (confirm(`Remove ${prod.name} from product catalog?`)) {
                                  deleteProduct(prod.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

        {/* Table Footer info */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-300 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>
            Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> catalog products
          </span>
          <span className="text-[11px] text-teal-700 font-medium">
            Click on stock pills to quickly toggle product availability
          </span>
        </div>
      </div>

      {/* Edit Product Modal (Kept for quick inline edits) */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in-50 zoom-in-95 max-h-[90vh] overflow-y-auto">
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
                  className="px-5 py-2 text-xs font-bold bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
