'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Gift,
  Sparkles,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  Plus,
  UploadCloud,
  Trash2,
  Edit2,
  X,
  AlertCircle,
  Truck
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { FastTrackRewardClaim, PhysicalRewardMilestone } from '../types';

interface CreateRewardViewProps {
  onBack: () => void;
}

const MONTH_OPTIONS = [
  'Month 1',
  'Month 2',
  'Month 3',
  'Month 4',
  'Month 5',
  'Month 6',
  'Month 7',
  'Month 8'
];

const CATEGORY_OPTIONS = [
  'Product Stock',
  'Home & Living',
  'Home Appliances',
  'Electronics',
  'Two-Wheeler',
  'Four-Wheeler Car',
  'Luxury Automobile'
];

export const CreateRewardView: React.FC<CreateRewardViewProps> = ({ onBack }) => {
  const {
    rewards,
    rewardMilestones,
    addReward,
    updateReward,
    deleteReward,
    addRewardMilestone,
    updateRewardMilestone,
    deleteRewardMilestone,
    showToast,
    selectedReward,
    setSelectedReward,
    selectedMilestone,
    setSelectedMilestone
  } = useAdmin();

  const formRef = useRef<HTMLDivElement>(null);

  // Form State - EXACT card fields only (no extra fields)
  const [editingRewardId, setEditingRewardId] = useState<string | null>(
    selectedMilestone ? selectedMilestone.id : (selectedReward ? selectedReward.id : null)
  );
  const [month, setMonth] = useState<string>(
    selectedMilestone?.month || (selectedReward?.milestone ? selectedReward.milestone.split(' ')[0] + ' ' + (selectedReward.milestone.split(' ')[1] || '1') : 'Month 1')
  );
  const [value, setValue] = useState<string>(
    selectedMilestone?.value
      ? selectedMilestone.value.replace(/[^0-9,]/g, '')
      : (selectedReward?.value ? selectedReward.value.replace(/[^0-9,]/g, '') : '299')
  );
  const [category, setCategory] = useState<string>(
    selectedMilestone?.category || selectedReward?.category || 'Product Stock'
  );
  const [rewardTitle, setRewardTitle] = useState<string>(
    selectedMilestone?.reward || selectedReward?.reward || ''
  );
  const [secondaryBonus, setSecondaryBonus] = useState<string>(
    selectedMilestone?.secondaryBonus || selectedReward?.secondaryBonus || ''
  );
  const [teamTarget, setTeamTarget] = useState<string>(
    selectedMilestone?.teamTarget || selectedReward?.teamTarget || '5 Active'
  );

  // Drag and Drop Image Upload State
  const [image, setImage] = useState<string>(
    selectedMilestone?.image || selectedReward?.image || ''
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Sync with selectedMilestone or selectedReward when either changes
  useEffect(() => {
    if (selectedMilestone) {
      setEditingRewardId(selectedMilestone.id);
      setMonth(selectedMilestone.month);
      setValue(selectedMilestone.value.replace(/[^0-9,]/g, ''));
      setCategory(selectedMilestone.category || 'Product Stock');
      setRewardTitle(selectedMilestone.reward || '');
      setSecondaryBonus(selectedMilestone.secondaryBonus || '');
      setTeamTarget(selectedMilestone.teamTarget || '5 Active');
      setImage(selectedMilestone.image || '');
    } else if (selectedReward) {
      setEditingRewardId(selectedReward.id);
      const mMatch = selectedReward.milestone.match(/Month\s*\d+/i);
      setMonth(mMatch ? mMatch[0] : selectedReward.milestone);
      setValue(selectedReward.value.replace(/[^0-9,]/g, ''));
      setCategory(selectedReward.category || 'Product Stock');
      setRewardTitle(selectedReward.reward || '');
      setSecondaryBonus(selectedReward.secondaryBonus || '');
      setTeamTarget(selectedReward.teamTarget || '5 Active');
      setImage(selectedReward.image || '');
    }
  }, [selectedMilestone, selectedReward]);

  // Handle Drag & Drop File Upload
  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Please drop or select a valid image file (PNG, JPG, JPEG, WEBP).');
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleRemoveImage = () => {
    setImage('');
    setImageError(null);
  };

  // Reset Form
  const resetForm = () => {
    setEditingRewardId(null);
    setSelectedReward(null);
    setSelectedMilestone(null);
    setMonth('Month 1');
    setValue('299');
    setCategory('Product Stock');
    setRewardTitle('');
    setSecondaryBonus('');
    setTeamTarget('5 Active');
    setImage('');
    setImageError(null);
  };

  // Edit an existing reward from the ledger
  const handleEditReward = (rew: PhysicalRewardMilestone) => {
    setEditingRewardId(rew.id);
    setSelectedMilestone(rew);
    setMonth(rew.month);
    setValue(rew.value.replace(/[^0-9,]/g, ''));
    setCategory(rew.category || 'Product Stock');
    setRewardTitle(rew.reward || '');
    setSecondaryBonus(rew.secondaryBonus || '');
    setTeamTarget(rew.teamTarget || '5 Active');
    setImage(rew.image || '');

    // Scroll smoothly to form
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Editing physical reward "${rew.reward}"`, 'info');
  };

  // Delete Reward
  const handleDeleteReward = (rew: PhysicalRewardMilestone) => {
    if (confirm(`Are you sure you want to delete reward "${rew.reward}"?`)) {
      deleteRewardMilestone(rew.id);
      deleteReward(rew.id);
      if (editingRewardId === rew.id) {
        resetForm();
      }
    }
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!rewardTitle.trim()) {
      showToast('Reward item title is required.', 'error');
      return;
    }
    if (!value.trim()) {
      showToast('Reward value is required.', 'error');
      return;
    }
    if (!category.trim()) {
      showToast('Category is required.', 'error');
      return;
    }

    const formattedValue = value.trim().startsWith('₹') ? value.trim() : `₹${value.trim()}`;
    const formattedMilestone = `${month} (${teamTarget.trim()})`;
    const monthNum = parseInt(month.replace(/[^0-9]/g, '')) || 1;

    if (editingRewardId) {
      updateRewardMilestone(editingRewardId, {
        month,
        monthNumber: monthNum,
        reward: rewardTitle.trim(),
        category: category.trim(),
        value: formattedValue,
        secondaryBonus: secondaryBonus.trim(),
        teamTarget: teamTarget.trim(),
        image: image.trim()
      });
      updateReward(editingRewardId, {
        milestone: formattedMilestone,
        reward: rewardTitle.trim(),
        category: category.trim(),
        value: formattedValue,
        secondaryBonus: secondaryBonus.trim(),
        teamTarget: teamTarget.trim(),
        image: image.trim()
      });
      setSelectedMilestone(null);
      setSelectedReward(null);
      resetForm();
      onBack();
    } else {
      addRewardMilestone({
        month,
        monthNumber: monthNum,
        reward: rewardTitle.trim(),
        category: category.trim(),
        value: formattedValue,
        secondaryBonus: secondaryBonus.trim(),
        teamTarget: teamTarget.trim(),
        image: image.trim()
      });
      addReward({
        associateId: 'SSH-849204',
        associateName: 'Pooja Sharma',
        milestone: formattedMilestone,
        reward: rewardTitle.trim(),
        category: category.trim(),
        value: formattedValue,
        status: 'Claimed',
        secondaryBonus: secondaryBonus.trim(),
        teamTarget: teamTarget.trim(),
        image: image.trim(),
        courierDetails: 'Ready for warehouse dispatch'
      });
      resetForm();
      onBack();
    }
  };

  // Live Card Preview values
  const previewMonth = month || 'Month 1';
  const previewValue = value ? (value.startsWith('₹') ? value : `₹${value}`) : '₹299';
  const previewCategory = category || 'PRODUCT STOCK';
  const previewTitle = rewardTitle || 'Physical Milestone Reward Title';
  const previewSecondary = secondaryBonus || '+ 14-Pack Fresher Milestone Bonus';
  const previewTeamTarget = teamTarget || '5 Active';
  const previewImage =
    image ||
    (category === 'Electronics'
      ? 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80'
      : category === 'Home Appliances'
      ? 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=600&q=80'
      : category === 'Home & Living'
      ? 'https://images.unsplash.com/photo-1614088445102-17b5f0d5718a?auto=format&fit=crop&w=600&q=80'
      : category === 'Two-Wheeler'
      ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80'
      : category === 'Four-Wheeler Car'
      ? 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80'
      : category === 'Luxury Automobile'
      ? 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80'
      : '/skyfee-product.jpg');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Return to Tours & Rewards"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#0d9488]" />
              {editingRewardId ? 'Edit Physical Reward' : 'Create Physical Milestone Reward'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingRewardId
                ? `Updating reward "${rewardTitle || editingRewardId}". Save to update member portal.`
                : 'Configure month-by-month physical rewards matching the exact cards on the website.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editingRewardId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
          >
            Back to Rewards
          </button>
        </div>
      </div>

      {/* Main Grid: Form on Left + Live Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" ref={formRef}>
        {/* Left Column: Form Builder with EXACT Card Fields */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0d9488]" />
                Reward Card Specifications
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Exact input fields matching the website milestone card. No extra fields.
              </p>
            </div>
            {editingRewardId && (
              <span className="px-2.5 py-1 rounded-full bg-teal-100 text-[#0d9488] font-bold text-[10px]">
                Editing Mode
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Field 1: Milestone Month & Field 2: Reward Value */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Milestone Month: *
                </label>
                <select
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                  required
                >
                  {MONTH_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Top-left badge on website card
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reward Value (₹): *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-600">
                    ₹
                  </span>
                  <input
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    placeholder="e.g. 24,999"
                    className="w-full pl-7 pr-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                    required
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Top-right green price badge
                </span>
              </div>
            </div>

            {/* Field 3: Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category: *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                required
              >
                {CATEGORY_OPTIONS.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Uppercase teal category tag above the title
              </span>
            </div>

            {/* Field 4: Reward Item / Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reward Item / Title: *
              </label>
              <input
                type="text"
                value={rewardTitle}
                onChange={e => setRewardTitle(e.target.value)}
                placeholder="e.g. Brand-New Smartphone (5G Dual Camera 128GB)"
                className="w-full px-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Main title displayed on the card
              </span>
            </div>

            {/* Field 5: Milestone Bonus / Subtitle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Milestone Bonus / Subtitle:
              </label>
              <input
                type="text"
                value={secondaryBonus}
                onChange={e => setSecondaryBonus(e.target.value)}
                placeholder="e.g. + 14-Pack Fresher Milestone Bonus or Plus Manali 2N/3D Tour"
                className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Highlighted perk box shown below the image
              </span>
            </div>

            {/* Field 6: Team Target Requirement */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Team Target Requirement: *
              </label>
              <input
                type="text"
                value={teamTarget}
                onChange={e => setTeamTarget(e.target.value)}
                placeholder="e.g. 5 Active or 125 Active"
                className="w-full px-3 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] outline-none"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Shows target associates for milestone progress (e.g. 11 / 125 Active)
              </span>
            </div>

            {/* Field 7: Reward Image (Drag and Drop Upload) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Reward Image:
              </label>

              {image ? (
                <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 group">
                  <div className="h-44 w-full relative">
                    <img
                      src={image}
                      alt="Reward Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove Image
                      </button>
                    </div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="font-bold truncate max-w-xs">
                      {image.startsWith('data:') ? 'Custom uploaded image (Ready)' : image}
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="text-rose-600 hover:text-rose-800 font-bold ml-2 cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-[#0d9488] bg-teal-50/50'
                      : 'border-slate-300 hover:border-[#0d9488] bg-slate-50/60'
                  }`}
                  onClick={() => document.getElementById('reward-file-input')?.click()}
                >
                  <input
                    id="reward-file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-teal-100 text-[#0d9488] flex items-center justify-center">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">
                        Drag & Drop reward image here, or{' '}
                        <span className="text-[#0d9488] underline">browse</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        PNG, JPG, JPEG, WEBP up to 5MB
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {imageError && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {imageError}
                </p>
              )}
            </div>

            {/* Submit & Reset Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-black bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>{editingRewardId ? 'Save Changes' : 'Publish Physical Reward'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Website Reward Card Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0d9488]" />
              Live Website Reward Card Preview
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              localhost:3001/ranks-rewards
            </span>
          </div>

          {/* Exact Replica of Website Fast-Track Card */}
          <div className="bg-white rounded-3xl border border-[#14b8a6] ring-1 ring-[#14b8a6]/20 transition-all flex flex-col justify-between overflow-hidden shadow-md max-w-sm mx-auto">
            {/* Top Card Image & Category Header */}
            <div className="relative h-44 bg-slate-100 overflow-hidden group">
              <img
                src={previewImage}
                alt={previewTitle}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Top Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-extrabold text-[10px] tracking-wider uppercase border border-white/20">
                  {previewMonth}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white font-black text-[11px] shadow">
                  {previewValue}
                </span>
              </div>

              {/* Bottom Tag */}
              <div className="absolute bottom-3 left-3 right-3">
                <span className="text-[10px] font-bold text-teal-300 block uppercase tracking-wider">
                  {previewCategory}
                </span>
                <h4 className="text-sm font-extrabold text-white leading-tight line-clamp-1">
                  {previewTitle}
                </h4>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {/* Secondary Bonus */}
                {previewSecondary && (
                  <p className="text-xs text-[#0d9488] font-bold bg-teal-50/70 p-2 rounded-xl border border-teal-100 line-clamp-2">
                    {previewSecondary}
                  </p>
                )}

                {/* Target vs Achieved Counter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold">Team Target:</span>
                    <span className="font-extrabold text-slate-800">
                      {previewTeamTarget}
                    </span>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0d9488] to-[#14b8a6] transition-all duration-700"
                      style={{ width: '45%' }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>45% Completed</span>
                    <span className="text-amber-600 font-bold">Qualification in Progress</span>
                  </div>
                </div>

                {/* Mock Dispatch & Delivery Pill */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-700 font-extrabold">
                    <Truck className="w-3.5 h-3.5 text-[#0d9488]" />
                    <span>DTDC Surface Express</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono">
                    AWB: DTDC-8849201 • Member Address
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  className="w-full py-2 rounded-xl text-xs font-bold text-center bg-teal-50 text-[#0d9488] border border-teal-200 cursor-default"
                >
                  Qualification in Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Configured Physical Rewards Ledger Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0d9488]" />
              Configured Physical Milestone Rewards ({rewardMilestones.length})
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live catalogue of physical gifts, electronics, and vehicles eligible across months 1 to 8.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-extrabold tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3 w-12 text-center">#</th>
                <th className="p-3">Milestone Month</th>
                <th className="p-3">Reward Item & Category</th>
                <th className="p-3">Value</th>
                <th className="p-3">Team Target</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {rewardMilestones.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No physical rewards configured. Use the form above to add one.
                  </td>
                </tr>
              ) : (
                rewardMilestones.map((rew, index) => (
                  <tr
                    key={rew.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      editingRewardId === rew.id ? 'bg-teal-50/40' : ''
                    }`}
                  >
                    <td className="p-3 text-center font-mono text-slate-400 text-[11px]">
                      {index + 1}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-[#0d9488] border border-teal-200">
                        {rew.month}
                      </span>
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-slate-900">{rew.reward}</p>
                      <p className="text-[10px] text-slate-500">{rew.category}</p>
                    </td>
                    <td className="p-3 whitespace-nowrap font-black text-emerald-700">
                      {rew.value}
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-700 font-bold">
                      {rew.teamTarget}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditReward(rew)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-teal-700 hover:bg-teal-50 border border-teal-200 cursor-pointer flex items-center gap-1"
                          title="Edit Reward"
                        >
                          <Edit2 className="w-3 h-3 text-[#0d9488]" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReward(rew)}
                          className="px-2 py-1 rounded-lg text-[11px] font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 cursor-pointer flex items-center"
                          title="Delete Reward"
                        >
                          <Trash2 className="w-3 h-3 text-rose-600" />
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
    </div>
  );
};
