'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  ShoppingBag,
  PackagePlus,
  CheckCircle2,
  UploadCloud,
  Trash2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate } from '../types';

// ==================== REGISTER ASSOCIATE MODAL ====================
export const RegisterAssociateModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { addAssociate } = useAdmin();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    gender: 'Female',
    sponsorId: 'SSH-10001 (Founder Desk)',
    sponsorName: 'Rajesh Verma',
    isActivated: true,
    city: '',
    state: '',
    pan: '',
    account: '',
    ifsc: '',
    bankName: '',
    upi: ''
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAssociate({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      gender: formData.gender,
      sponsorId: formData.sponsorId,
      sponsorName: formData.sponsorName,
      isActivated: formData.isActivated,
      rank: formData.isActivated ? 'Star' : 'Registered Associate',
      bvPoints: formData.isActivated ? 100 : 0,
      city: formData.city || 'Delhi',
      state: formData.state || 'Delhi',
      pan: formData.pan || 'ABCPS9021K',
      kycStatus: formData.pan ? 'Verified' : 'Pending',
      bankDetails: {
        account: formData.account,
        ifsc: formData.ifsc,
        bankName: formData.bankName || 'State Bank of India',
        holderName: formData.name,
        upi: formData.upi
      }
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#04433d]" />
            <h3 className="font-bold text-slate-900 text-lg">Register New User</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Meenakshi Sundaram"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number *</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 00000"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="associate@example.com"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs cursor-pointer"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Sponsor ID</label>
              <input
                type="text"
                value={formData.sponsorId}
                onChange={e => setFormData({ ...formData, sponsorId: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Sponsor Name</label>
              <input
                type="text"
                value={formData.sponsorName}
                onChange={e => setFormData({ ...formData, sponsorName: e.target.value })}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-teal-900 block">ID Activation (₹1,100 Starter Kit)</span>
              <p className="text-[11px] text-teal-700">Qualify immediately as Level 1 Star Leader with 100 BV</p>
            </div>
            <input
              type="checkbox"
              checked={formData.isActivated}
              onChange={e => setFormData({ ...formData, isActivated: e.target.checked })}
              className="w-5 h-5 accent-[#0d9488] rounded cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">PAN Card</label>
              <input
                type="text"
                value={formData.pan}
                onChange={e => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                placeholder="ABCPS1234F"
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs uppercase"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Chandigarh"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={e => setFormData({ ...formData, state: e.target.value })}
                placeholder="e.g. Punjab"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer"
            >
              Complete Registration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== CREATE DIRECT ORDER MODAL ====================
export const CreateOrderModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { products, associates, addOrder } = useAdmin();
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState(associates[0]?.name || 'Pooja Sharma');
  const [phone, setPhone] = useState(associates[0]?.phone || '+91 98765 12345');
  const [city, setCity] = useState('Chandigarh');
  const [state, setState] = useState('Punjab');
  const [address, setAddress] = useState('Sector 18 Market');
  const [pincode, setPincode] = useState('160018');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const chosenProduct = products.find(p => p.id === selectedProductId) || products[0];
  const orderAmount = (chosenProduct?.price || 1100) * quantity;
  const orderBV = (chosenProduct?.bv || 100) * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenProduct) return;

    addOrder({
      amount: orderAmount,
      bv: orderBV,
      items: [
        {
          id: chosenProduct.id,
          name: chosenProduct.name,
          price: chosenProduct.price,
          quantity,
          bv: chosenProduct.bv,
          packCount: chosenProduct.packCount
        }
      ],
      shippingAddress: {
        name: customerName,
        phone,
        address,
        city,
        state,
        pincode
      }
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-lg">Create Direct Customer Order</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Select Skyfee Product SKU:</label>
            <select
              value={selectedProductId}
              onChange={e => setSelectedProductId(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs cursor-pointer"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - ₹{p.price} ({p.bv} BV)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Quantity:</label>
              <input
                type="number"
                min="1"
                max="50"
                value={quantity}
                onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Total Payable:</label>
              <div className="px-3.5 py-2 text-sm font-black text-slate-900 bg-slate-100 rounded-xl border border-slate-300">
                ₹{orderAmount.toLocaleString('en-IN')} <span className="text-xs text-purple-700 font-bold">({orderBV} BV)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Recipient Name:</label>
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number:</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Delivery Street Address:</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">City:</label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">State:</label>
              <input
                type="text"
                value={state}
                onChange={e => setState(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pincode:</label>
              <input
                type="text"
                value={pincode}
                onChange={e => setPincode(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer"
            >
              Generate Order & Assign Packing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== ADD PRODUCT MODAL ====================
export const AddProductModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { addProduct } = useAdmin();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const category = 'Monthly Repurchase';
  const [price, setPrice] = useState(270);
  const [mrp, setMrp] = useState(299);
  const [bv, setBv] = useState(25);
  const [packCount, setPackCount] = useState(1);
  const [padCount, setPadCount] = useState(20);
  const stockQuantity = 1000;
  const [image, setImage] = useState<string>('');
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('File size should be less than 5MB.');
      return;
    }
    setImageError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      name,
      tagline,
      category,
      price,
      mrp,
      bv,
      packCount,
      padCount,
      stockQuantity,
      image: image || '/skyfee-product.jpg',
      inStock: true
    });
    setName('');
    setTagline('');
    setImage('');
    setImageError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-[#04433d]" />
            <h3 className="font-bold text-slate-900 text-lg">Add New Skyfee Product</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Product Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Skyfee™ Overnight Heavy Flow (10 Packs)"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Tagline / Brief</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              placeholder="e.g. 200 Total XL Pads • 250 BV"
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
            />
          </div>

          {/* Product Image Upload Section */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Product Image
            </label>

            {image ? (
              <div className="relative flex items-center gap-4 p-3 bg-teal-50/50 border border-teal-200 rounded-xl">
                <div className="w-16 h-16 bg-white rounded-lg border border-teal-100 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-xs">
                  <img
                    src={image}
                    alt="Product Preview"
                    className="w-full h-full object-contain rounded"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Image uploaded successfully
                  </p>
                  <p className="text-[11px] text-teal-600 font-medium">Ready for catalog and invoice display</p>
                  <div className="flex items-center gap-2 mt-2">
                    <label className="text-[11px] font-bold text-teal-700 bg-white px-2.5 py-1 rounded-lg border border-teal-300 hover:bg-teal-50 cursor-pointer shadow-2xs transition-colors">
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setImage('')}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-xl p-4 text-center transition-colors bg-slate-50/60 hover:bg-teal-50/20 group"
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-teal-700 hover:underline cursor-pointer">
                      Click to upload product image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-slate-500"> or drag and drop</span>
                  </div>
                  <p className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</p>
                </div>
              </div>
            )}

            {imageError && (
              <p className="text-[11px] text-rose-600 font-medium mt-1">{imageError}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">DP Price (₹) *</label>
              <input
                type="number"
                value={price}
                onChange={e => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">MRP (₹) *</label>
              <input
                type="number"
                value={mrp}
                onChange={e => setMrp(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-purple-700 block mb-1">BV Points *</label>
              <input
                type="number"
                value={bv}
                onChange={e => setBv(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pack Count:</label>
              <input
                type="number"
                value={packCount}
                onChange={e => setPackCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pad Count:</label>
              <input
                type="number"
                value={padCount}
                onChange={e => setPadCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer"
            >
              Save Product to Catalog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== ASSOCIATE DETAIL MODAL ====================
export const AssociateDetailModal: React.FC<{
  associate: Associate | null;
  onClose: () => void;
}> = ({ associate, onClose }) => {
  const { verifyKYC, toggleAssociateActivation, deleteAssociate } = useAdmin();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (associate) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [associate, onClose]);

  if (!associate) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col p-6 sm:p-7 shadow-2xl border border-slate-200/90 animate-in fade-in-50 zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#04433d] to-[#0d9488] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {associate.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{associate.name}</h3>
              <p className="font-mono text-xs text-teal-600">{associate.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs overflow-y-auto flex-1 pr-1">
          {/* Quick Status Bar */}
          <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Leadership Rank</span>
              <p className="font-bold text-slate-900 mt-0.5">{associate.rank}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Accumulated BV</span>
              <p className="font-black text-purple-700 mt-0.5">{associate.bvPoints} BV</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Downline Team</span>
              <p className="font-bold text-teal-700 mt-0.5">{associate.teamSize} Pax</p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Phone:</span>
              <strong className="text-slate-800">{associate.phone}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email:</span>
              <strong className="text-slate-800">{associate.email || 'N/A'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Location:</span>
              <strong className="text-slate-800">{associate.city || 'Delhi'}, {associate.state || 'India'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Joined Date:</span>
              <strong className="text-slate-800">{associate.joinedDate}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Sponsor:</span>
              <strong className="text-slate-800">{associate.sponsorName} ({associate.sponsorId})</strong>
            </div>
          </div>

          {/* Bank & KYC */}
          <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Bank & Settlement Account</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${associate.kycStatus === 'Verified'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
                  }`}
              >
                KYC: {associate.kycStatus}
              </span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-slate-500">Bank Name:</span>
              <strong className="text-slate-800">{associate.bankDetails?.bankName || 'HDFC Bank'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">A/c Number:</span>
              <strong className="font-mono text-slate-800">{associate.bankDetails?.account || 'N/A'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">IFSC Code:</span>
              <strong className="font-mono text-slate-800">{associate.bankDetails?.ifsc || 'N/A'}</strong>
            </div>
            {associate.bankDetails?.upi && (
              <div className="flex justify-between">
                <span className="text-slate-500">UPI ID:</span>
                <strong className="font-mono text-teal-700">{associate.bankDetails.upi}</strong>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">PAN Number:</span>
              <strong className="font-mono text-slate-800">{associate.pan}</strong>
            </div>
          </div>

          {/* Quick Management Actions */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">KYC Status Verification:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => verifyKYC(associate.id, 'Verified')}
                  className="px-3 py-1.5 rounded-xl font-bold text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shadow-2xs transition-all cursor-pointer"
                >
                  Approve KYC
                </button>
                <button
                  onClick={() => verifyKYC(associate.id, 'Rejected')}
                  className="px-3 py-1.5 rounded-xl font-bold text-xs bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 shadow-2xs transition-all cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="font-semibold text-slate-700">Account Activation:</span>
              <button
                onClick={() => toggleAssociateActivation(associate.id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-2xs transition-all cursor-pointer ${associate.isActivated
                  ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  }`}
              >
                {associate.isActivated ? 'Deactivate ID' : 'Activate ID (100 BV)'}
              </button>
            </div>
          </div>
        </div>

        <div className="shrink-0 mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete user "${associate.name}" (${associate.id})? This action cannot be undone.`)) {
                deleteAssociate(associate.id);
                onClose();
              }
            }}
            className="px-3.5 py-2 text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
            title={`Delete ${associate.name}`}
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Delete User</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-300 cursor-pointer shadow-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
