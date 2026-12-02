'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Gift,
  Sparkles,
  Check,
  CheckCircle2,
  Plus,
  UploadCloud,
  Trash2,
  X,
  AlertCircle,
  Truck,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { tourService } from '../services/tourService';

interface CreateRewardViewProps {
  onBack: () => void;
}

export const CreateRewardView: React.FC<CreateRewardViewProps> = ({ onBack }) => {
  const {
    addReward,
    updateReward,
    addRewardMilestone,
    updateRewardMilestone,
    showToast,
    selectedReward,
    setSelectedReward,
    selectedMilestone,
    setSelectedMilestone
  } = useAdmin();

  const formRef = useRef<HTMLDivElement>(null);

  // Form State - Blank by default, filled manually by Admin (or loaded if editing)
  const [editingRewardId, setEditingRewardId] = useState<string | null>(
    selectedMilestone ? selectedMilestone.id : (selectedReward ? selectedReward.id : null)
  );
  const [month, setMonth] = useState<string>(
    selectedMilestone?.month || (selectedReward?.milestone ? selectedReward.milestone.split(' ')[0] + ' ' + (selectedReward.milestone.split(' ')[1] || '') : '')
  );
  const [value, setValue] = useState<string>(
    selectedMilestone?.value
      ? selectedMilestone.value.replace(/[^0-9,]/g, '')
      : (selectedReward?.value ? selectedReward.value.replace(/[^0-9,]/g, '') : '')
  );
  const [category, setCategory] = useState<string>(
    selectedMilestone?.category || selectedReward?.category || ''
  );
  const [rewardTitle, setRewardTitle] = useState<string>(
    selectedMilestone?.reward || selectedReward?.reward || ''
  );
  const [secondaryBonus, setSecondaryBonus] = useState<string>(
    selectedMilestone?.secondaryBonus || selectedReward?.secondaryBonus || ''
  );
  const [teamTarget, setTeamTarget] = useState<string>(
    selectedMilestone?.teamTarget || selectedReward?.teamTarget || ''
  );
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Drag and Drop Image Upload State (Blank by default)
  const [image, setImage] = useState<string>(
    selectedMilestone?.image || selectedReward?.image || ''
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Sync with selectedMilestone or selectedReward when either is selected for editing
  useEffect(() => {
    if (selectedMilestone) {
      setEditingRewardId(selectedMilestone.id);
      setMonth(selectedMilestone.month || '');
      setValue(selectedMilestone.value ? selectedMilestone.value.replace(/[^0-9,]/g, '') : '');
      setCategory(selectedMilestone.category || '');
      setRewardTitle(selectedMilestone.reward || '');
      setSecondaryBonus(selectedMilestone.secondaryBonus || '');
      setTeamTarget(selectedMilestone.teamTarget || '');
      setImage(selectedMilestone.image || '');
    } else if (selectedReward) {
      setEditingRewardId(selectedReward.id);
      const mMatch = selectedReward.milestone.match(/Month\s*\d+/i);
      setMonth(mMatch ? mMatch[0] : selectedReward.milestone);
      setValue(selectedReward.value ? selectedReward.value.replace(/[^0-9,]/g, '') : '');
      setCategory(selectedReward.category || '');
      setRewardTitle(selectedReward.reward || '');
      setSecondaryBonus(selectedReward.secondaryBonus || '');
      setTeamTarget(selectedReward.teamTarget || '');
      setImage(selectedReward.image || '');
    }
  }, [selectedMilestone, selectedReward]);

  // Handle Drag & Drop File Upload via Cloudinary
  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Please drop or select a valid image file (PNG, JPG, JPEG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('File size should be less than 5MB.');
      return;
    }
    setImageError(null);
    setIsUploadingImage(true);
    try {
      const uploadRes = await tourService.uploadAdminImage(file, 'rewards');
      if (uploadRes.success && uploadRes.url) {
        setImage(uploadRes.url);
        return;
      }
      setImageError(uploadRes.error || 'Failed to upload reward image.');
    } finally {
      setIsUploadingImage(false);
    }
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

  // Reset Form completely blank
  const resetForm = () => {
    setEditingRewardId(null);
    setSelectedReward(null);
    setSelectedMilestone(null);
    setMonth('');
    setValue('');
    setCategory('');
    setRewardTitle('');
    setSecondaryBonus('');
    setTeamTarget('');
    setImage('');
    setImageError(null);
  };

  const handleBack = () => {
    setSelectedReward(null);
    setSelectedMilestone(null);
    resetForm();
    onBack();
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;

    if (!month.trim()) {
      showToast('Milestone Month is required (e.g. Month 1).', 'error');
      return;
    }
    if (!value.trim()) {
      showToast('Reward value is required (e.g. 24,999).', 'error');
      return;
    }
    if (!category.trim()) {
      showToast('Category is required (e.g. Electronics).', 'error');
      return;
    }
    if (!rewardTitle.trim()) {
      showToast('Reward item title is required.', 'error');
      return;
    }
    if (!teamTarget.trim()) {
      showToast('Team target requirement is required (e.g. 5 Active).', 'error');
      return;
    }

    const formattedValue = value.trim().startsWith('₹') ? value.trim() : `₹${value.trim()}`;
    const formattedMilestone = `${month.trim()} (${teamTarget.trim()})`;
    const monthNum = parseInt(month.replace(/[^0-9]/g, '')) || 1;

    setIsSubmitting(true);
    try {
      if (editingRewardId) {
        await updateRewardMilestone(editingRewardId, {
          month: month.trim(),
          monthNumber: monthNum,
          reward: rewardTitle.trim(),
          category: category.trim(),
          value: formattedValue,
          secondaryBonus: secondaryBonus.trim(),
          teamTarget: teamTarget.trim(),
          image: image.trim()
        });
        await updateReward(editingRewardId, {
          milestone: formattedMilestone,
          reward: rewardTitle.trim(),
          category: category.trim(),
          value: formattedValue,
          secondaryBonus: secondaryBonus.trim(),
          teamTarget: teamTarget.trim(),
          image: image.trim()
        });
        showToast(`Reward "${rewardTitle.trim()}" updated successfully!`, 'success');
        setSelectedMilestone(null);
        setSelectedReward(null);
        resetForm();
        onBack();
      } else {
        await addRewardMilestone({
          month: month.trim(),
          monthNumber: monthNum,
          reward: rewardTitle.trim(),
          category: category.trim(),
          value: formattedValue,
          secondaryBonus: secondaryBonus.trim(),
          teamTarget: teamTarget.trim(),
          image: image.trim()
        });
        await addReward({
          associateId: 'ALL-MEMBERS',
          associateName: 'All Qualified Associates',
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
        showToast(`Physical reward "${rewardTitle.trim()}" published successfully!`, 'success');
        resetForm();
        onBack();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Live Card Preview values (fallbacks for live preview display only)
  const previewMonth = month.trim() || 'Milestone Month';
  const previewValue = value.trim() ? (value.trim().startsWith('₹') ? value.trim() : `₹${value.trim()}`) : '₹0';
  const previewCategory = category.trim() ? category.trim().toUpperCase() : 'CATEGORY';
  const previewTitle = rewardTitle.trim() || 'Reward Item Title';
  const previewSecondary = secondaryBonus.trim();
  const previewTeamTarget = teamTarget.trim() || 'Target Active';

  return (
    <div className="space-y-6 w-full pb-12">
      {/* Top Header Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Return to Physical Rewards"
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
                ? `Editing reward "${rewardTitle || editingRewardId}". Save changes to update live catalog.`
                : 'Configure a new physical reward manually. Fill all card specifications and upload custom image.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editingRewardId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
          >
            Back to Rewards
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || isUploadingImage}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : editingRewardId ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>
              {isUploadingImage
                ? 'Uploading Image...'
                : isSubmitting
                  ? editingRewardId
                    ? 'Saving Changes...'
                    : 'Publishing...'
                  : editingRewardId
                    ? 'Save Changes'
                    : 'Publish Physical Reward'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Grid: Card Input Fields on Left + Live Website Card Preview on Right ONLY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" ref={formRef}>
        {/* Left Column: Form Builder with EXACT Card Inputs */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0d9488]" />
                Reward Card Specifications
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Manual inputs matching the website milestone card. All fields must be filled by Admin.
              </p>
            </div>
            {editingRewardId ? (
              <span className="px-2.5 py-1 rounded-full bg-teal-100 text-[#0d9488] font-bold text-[10px]">
                Editing Mode
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px]">
                Manual Entry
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
                <input
                  type="text"
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                  placeholder="e.g. Month 1, Month 2, Month 3..."
                  className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Shown on top-left pill on the card
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reward Value (₹): *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-600">
                    ₹
                  </span>
                  <input
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    placeholder="e.g. 24,999"
                    className="w-full pl-8 pr-3.5 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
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
              <input
                type="text"
                value={category}
                onChange={e => setCategory(e.target.value)}
                placeholder="e.g. Product Stock, Electronics, Home Appliances, Two-Wheeler..."
                className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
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
                className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Main reward title displayed on the card
              </span>
            </div>

            {/* Field 5: Milestone Bonus / Subtitle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Milestone Bonus / Subtitle (Optional):
              </label>
              <input
                type="text"
                value={secondaryBonus}
                onChange={e => setSecondaryBonus(e.target.value)}
                placeholder="e.g. + 14-Pack Fresher Milestone Bonus or Plus Manali 2N/3D Tour"
                className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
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
                className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Shows target associates for milestone progress (e.g. 11 / 125 Active)
              </span>
            </div>

            {/* Field 7: Reward Image (Drag and Drop Upload) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Reward Image (Drag & Drop or Browse):
              </label>

              {image ? (
                <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 group">
                  <div className="h-48 w-full relative">
                    <img
                      src={image}
                      alt="Reward Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove Image
                      </button>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="font-bold truncate max-w-xs flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Image Uploaded Successfully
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
                  className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer ${isDragging
                      ? 'border-[#0d9488] bg-teal-50/60'
                      : 'border-slate-300 hover:border-teal-500 bg-slate-50/50 hover:bg-teal-50/20'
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
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0d9488] flex items-center justify-center shadow-xs border border-teal-200">
                      {isUploadingImage ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <UploadCloud className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">
                        {isUploadingImage ? (
                          'Uploading image to Cloudinary...'
                        ) : (
                          <>
                            Drag & Drop reward image here, or{' '}
                            <span className="text-[#0d9488] underline">browse files</span>
                          </>
                        )}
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
                Reset Fields
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-black bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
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
              ranks-rewards
            </span>
          </div>

          {/* Exact Replica of Website Fast-Track Card */}
          <div className="bg-white rounded-3xl border border-[#14b8a6] ring-1 ring-[#14b8a6]/20 transition-all flex flex-col justify-between overflow-hidden shadow-md max-w-sm mx-auto">
            {/* Top Card Image & Category Header */}
            <div className="relative h-48 bg-slate-900 overflow-hidden group">
              {image ? (
                <img
                  src={image}
                  alt={previewTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400 p-4 text-center">
                  <Gift className="w-10 h-10 text-teal-400/60 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-300">No Image Uploaded</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Drop an image on the left to preview</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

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
                {previewSecondary ? (
                  <p className="text-xs text-[#0d9488] font-bold bg-teal-50/70 p-2 rounded-xl border border-teal-100 line-clamp-2">
                    {previewSecondary}
                  </p>
                ) : (
                  <div className="p-2 rounded-xl border border-dashed border-slate-200 text-center">
                    <span className="text-[10px] text-slate-400 italic">Optional Bonus perk not specified</span>
                  </div>
                )}

                {/* Target vs Achieved Counter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold">Team Target:</span>
                    <span className="font-extrabold text-slate-800">
                      {previewTeamTarget}
                    </span>
                  </div>

                  {/* Progress Bar */}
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

                {/* Dispatch & Delivery Pill */}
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
    </div>
  );
};
