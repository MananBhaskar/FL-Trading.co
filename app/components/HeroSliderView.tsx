'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Upload,
  Loader2,
  X,
} from 'lucide-react';
import { heroSlideService, HeroSlideItem } from '../services/heroSlideService';

const ICON_OPTIONS = [
  { value: 'award', label: 'Award' },
  { value: 'palmtree', label: 'Palmtree (Tours)' },
  { value: 'gift', label: 'Gift (Rewards)' },
  { value: 'car', label: 'Car (Mobility)' },
  { value: 'sparkles', label: 'Sparkles (Elite)' },
  { value: 'plane', label: 'Plane (Travel)' },
  { value: 'shield', label: 'Shield' },
];

const COLOR_OPTIONS = [
  { value: 'text-amber-400', label: 'Amber' },
  { value: 'text-emerald-400', label: 'Emerald' },
  { value: 'text-yellow-400', label: 'Yellow' },
  { value: 'text-cyan-400', label: 'Cyan' },
  { value: 'text-purple-300', label: 'Purple' },
];

const CTA_ACTIONS: Array<{ value: 'order' | 'tours' | 'rewards' | 'plan'; label: string }> = [
  { value: 'order', label: 'Order / Register' },
  { value: 'tours', label: 'Explore Tours' },
  { value: 'rewards', label: 'View Rewards' },
  { value: 'plan', label: 'Explore Plan' },
];

const EMPTY_FORM: Omit<HeroSlideItem, 'id' | 'createdAt' | 'updatedAt'> = {
  badge: '',
  badgeIcon: 'award',
  badgeColor: 'text-amber-400',
  imageUrl: '',
  imageAlt: '',
  imageFit: 'cover',
  specs: ['', '', '', ''],
  priceHighlight: '',
  priceSub: '',
  ctaText: 'Explore',
  ctaAction: 'order',
  sortOrder: 0,
  isActive: true,
};

export const HeroSliderView: React.FC = () => {
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadSlides = async () => {
    setLoading(true);
    setError(null);
    const res = await heroSlideService.getSlides();
    if (res.success) {
      setSlides(res.data);
    } else {
      setError(res.error || 'Failed to load hero slides');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSlides();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: slides.length });
    setShowModal(true);
  };

  const openEditModal = (slide: HeroSlideItem) => {
    setEditingId(slide.id);
    const paddedSpecs = [...(slide.specs || [])];
    while (paddedSpecs.length < 4) paddedSpecs.push('');
    setForm({
      badge: slide.badge,
      badgeIcon: slide.badgeIcon || 'award',
      badgeColor: slide.badgeColor || 'text-amber-400',
      imageUrl: slide.imageUrl,
      imageAlt: slide.imageAlt || '',
      imageFit: slide.imageFit || 'cover',
      specs: paddedSpecs.slice(0, 4),
      priceHighlight: slide.priceHighlight,
      priceSub: slide.priceSub || '',
      ctaText: slide.ctaText || 'Explore',
      ctaAction: slide.ctaAction || 'order',
      sortOrder: slide.sortOrder ?? 0,
      isActive: slide.isActive !== false,
    });
    setShowModal(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.badge.trim() || !form.imageUrl.trim() || !form.priceHighlight.trim()) {
      setError('Badge, Image, and Title are required.');
      return;
    }

    setSaving(true);
    setError(null);
    const payload = {
      ...form,
      specs: form.specs.map((s) => s.trim()).filter(Boolean),
    };

    const res = editingId
      ? await heroSlideService.updateSlide(editingId, payload)
      : await heroSlideService.createSlide(payload);

    setSaving(false);
    if (res.success) {
      setShowModal(false);
      await loadSlides();
    } else {
      setError(res.error || 'Failed to save slide');
    }
  };

  const handleToggleActive = async (slide: HeroSlideItem) => {
    const res = await heroSlideService.updateSlide(slide.id, { isActive: !slide.isActive });
    if (res.success) {
      await loadSlides();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this hero slide?')) return;
    const res = await heroSlideService.deleteSlide(id);
    if (res.success) {
      await loadSlides();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Frontend Hero Slider</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage dynamic images and cards rendered on the frontend hero slider.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white text-sm font-semibold rounded-xl hover:bg-teal-700 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Hero Slide
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        </div>
      ) : slides.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
          <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-700 font-semibold">No dynamic hero slides yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Add slides here to dynamically render them on the frontend hero card slider.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="relative h-44 bg-gray-900">
                <img
                  src={slide.imageUrl}
                  alt={slide.imageAlt || slide.badge}
                  className={`w-full h-full ${slide.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'}`}
                />
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    slide.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {slide.isActive ? 'Active' : 'Hidden'}
                </span>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 text-white">
                  Order: {slide.sortOrder}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    {slide.badge}
                  </p>
                  <h3 className="text-lg font-bold text-gray-900 mt-0.5">{slide.priceHighlight}</h3>
                  {slide.priceSub && <p className="text-xs text-gray-500">{slide.priceSub}</p>}
                  {slide.specs?.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-gray-600">
                      {slide.specs.map((spec, idx) => (
                        <li key={idx} className="truncate">• {spec}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleToggleActive(slide)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    {slide.isActive ? (
                      <>
                        <XCircle className="w-4 h-4 text-amber-500" />
                        Hide
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Activate
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(slide)}
                      className="p-1.5 text-gray-500 hover:text-teal-600 rounded-lg hover:bg-gray-100 cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(slide.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editingId ? 'Edit Hero Slide' : 'Add Hero Slide'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge Text *</label>
                  <input
                    type="text"
                    required
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="e.g. Skyfee™ Hygiene Care Kit"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.priceHighlight}
                    onChange={(e) => setForm({ ...form, priceHighlight: e.target.value })}
                    placeholder="e.g. Hygiene Starter Kit"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={form.priceSub}
                    onChange={(e) => setForm({ ...form, priceSub: e.target.value })}
                    placeholder="e.g. Essential Daily Wellness Pack"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Image URL or Upload *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://... or upload image"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Icon</label>
                  <select
                    value={form.badgeIcon}
                    onChange={(e) => setForm({ ...form, badgeIcon: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge Color</label>
                  <select
                    value={form.badgeColor}
                    onChange={(e) => setForm({ ...form, badgeColor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    {COLOR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Image Fit</label>
                  <select
                    value={form.imageFit}
                    onChange={(e) => setForm({ ...form, imageFit: e.target.value as 'contain' | 'cover' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">CTA Action</label>
                  <select
                    value={form.ctaAction}
                    onChange={(e) => setForm({ ...form, ctaAction: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  >
                    {CTA_ACTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Bullet Points (up to 4)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {form.specs.map((spec, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={spec}
                      onChange={(e) => {
                        const next = [...form.specs];
                        next[idx] = e.target.value;
                        setForm({ ...form, specs: next });
                      }}
                      placeholder={`Feature ${idx + 1}`}
                      className="px-3 py-2 border border-gray-300 rounded-xl text-sm"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-teal-600 text-white text-sm font-semibold rounded-xl hover:bg-teal-700 disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
