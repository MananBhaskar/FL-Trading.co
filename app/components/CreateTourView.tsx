'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Palmtree,
  Check,
  CheckCircle2,
  Layers,
  Globe,
  Plus,
  UploadCloud,
  Trash2,
  X,
  AlertCircle
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType, TourQualification } from '../types';
import { tourService, resolveTourImageUrl } from '../services/tourService';

interface CreateTourViewProps {
  onBack: () => void;
}

const getTourType = (tour: TourQualification) => {
  if (tour.tourType && tour.tourType.trim()) return tour.tourType.trim();
  if (tour.notes && tour.notes.includes('• Criteria:')) {
    return tour.notes.split('• Criteria:')[0].trim();
  }
  return tour.notes || '';
};

const getTeamNeeded = (tour: TourQualification) => {
  if (tour.teamNeeded && tour.teamNeeded.trim()) return tour.teamNeeded.trim();
  if (tour.notes && tour.notes.includes('• Criteria:')) {
    return tour.notes.split('• Criteria:')[1].trim();
  }
  return '';
};

const getRankDisplay = (r: RankType) => {
  switch (r) {
    case 'Ruby': return 'Ruby (Level 4)';
    case 'Platinum': return 'Platinum (Level 5)';
    case 'Diamond': return 'Diamond (Level 6)';
    case 'Crown': return 'Crown (Level 7)';
    case 'King': return 'King (Level 8)';
    case 'Gold': return 'Gold (Level 3)';
    case 'Silver': return 'Silver (Level 2)';
    case 'Star': return 'Star (Level 1)';
    default: return `${r} (Level 1)`;
  }
};

export const CreateTourView: React.FC<CreateTourViewProps> = ({ onBack }) => {
  const {
    addTour,
    updateTour,
    addTourPackage,
    updateTourPackage,
    showToast,
    selectedTour,
    setSelectedTour,
    selectedTourPackage,
    setSelectedTourPackage
  } = useAdmin();
  const formRef = useRef<HTMLDivElement>(null);

  // Form State - Blank by default, filled manually by Admin (or loaded if editing)
  const initialTour = selectedTourPackage || selectedTour;
  const [editingTourId, setEditingTourId] = useState<string | null>(
    selectedTourPackage ? selectedTourPackage.id : (selectedTour ? selectedTour.id : null)
  );
  const [rank, setRank] = useState<RankType>(initialTour ? initialTour.rank : 'Ruby');
  const [rankDisplay, setRankDisplay] = useState(
    initialTour ? getRankDisplay(initialTour.rank) : ''
  );
  const [duration, setDuration] = useState(initialTour ? initialTour.duration || '' : '');
  const [tourType, setTourType] = useState(
    selectedTourPackage?.tourType || (selectedTour ? getTourType(selectedTour) : '')
  );
  const [destination, setDestination] = useState(initialTour ? initialTour.destination || '' : '');
  const [teamNeeded, setTeamNeeded] = useState(
    selectedTourPackage?.teamNeeded || (selectedTour ? getTeamNeeded(selectedTour) : '')
  );
  const [highlightsText, setHighlightsText] = useState(
    initialTour?.highlights && initialTour.highlights.length > 0
      ? initialTour.highlights.join('\n')
      : ''
  );

  // Drag and Drop Image Upload State
  const [image, setImage] = useState<string>(initialTour ? resolveTourImageUrl(initialTour.image) || '' : '');
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Automatically sync whenever selectedTourPackage or selectedTour changes in AdminContext
  useEffect(() => {
    if (selectedTourPackage) {
      setEditingTourId(selectedTourPackage.id);
      setRank(selectedTourPackage.rank);
      setRankDisplay(getRankDisplay(selectedTourPackage.rank));
      setDuration(selectedTourPackage.duration || '');
      setTourType(selectedTourPackage.tourType && selectedTourPackage.tourType.toLowerCase() !== 'product stock' ? selectedTourPackage.tourType : '');
      setDestination(selectedTourPackage.destination || '');
      setTeamNeeded(selectedTourPackage.teamNeeded);
      setImage(selectedTourPackage.image && !selectedTourPackage.image.includes('skyfee') ? selectedTourPackage.image : '');
      setHighlightsText(
        selectedTourPackage.highlights && selectedTourPackage.highlights.length > 0
          ? selectedTourPackage.highlights.join('\n')
          : ''
      );
    } else if (selectedTour) {
      setEditingTourId(selectedTour.id);
      setRank(selectedTour.rank);
      setRankDisplay(getRankDisplay(selectedTour.rank));
      setDuration(selectedTour.duration || '');
      setTourType(getTourType(selectedTour) && getTourType(selectedTour).toLowerCase() !== 'product stock' ? getTourType(selectedTour) : '');
      setDestination(selectedTour.destination || '');
      setTeamNeeded(getTeamNeeded(selectedTour));
      setImage(selectedTour.image && !selectedTour.image.includes('skyfee') ? selectedTour.image : '');
      setHighlightsText(
        selectedTour.highlights && selectedTour.highlights.length > 0
          ? selectedTour.highlights.join('\n')
          : ''
      );
    }
  }, [selectedTourPackage, selectedTour]);

  // Parse lines from textarea into array
  const parsedHighlights = useMemo(() => {
    return highlightsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
  }, [highlightsText]);

  // Handle Drag & Drop File Upload via POST /api/admin/upload?type=tours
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
    const uploadRes = await tourService.uploadTourImage(file);
    setIsUploadingImage(false);

    if (uploadRes.success && uploadRes.url) {
      setImage(uploadRes.url);
      showToast('Tour image uploaded to server!', 'success');
      return;
    }

    // Fallback to local DataURL preview if upload endpoint is unreachable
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

  const handleRankChange = (selectedRankDisplay: string) => {
    setRankDisplay(selectedRankDisplay);
    if (selectedRankDisplay.includes('Ruby')) setRank('Ruby');
    else if (selectedRankDisplay.includes('Platinum')) setRank('Platinum');
    else if (selectedRankDisplay.includes('Diamond')) setRank('Diamond');
    else if (selectedRankDisplay.includes('Crown')) setRank('Crown');
    else if (selectedRankDisplay.includes('King')) setRank('King');
    else if (selectedRankDisplay.includes('Gold')) setRank('Gold');
    else if (selectedRankDisplay.includes('Silver')) setRank('Silver');
    else if (selectedRankDisplay.includes('Star')) setRank('Star');
    else setRank('Ruby');
  };

  // Reset form to blank create state
  const resetForm = () => {
    setEditingTourId(null);
    setSelectedTour(null);
    setSelectedTourPackage(null);
    setRank('Ruby');
    setRankDisplay('');
    setDuration('');
    setTourType('');
    setDestination('');
    setTeamNeeded('');
    setHighlightsText('');
    setImage('');
    setImageError(null);
  };

  const handleBack = () => {
    setSelectedTour(null);
    setSelectedTourPackage(null);
    resetForm();
    onBack();
  };

  // Submit Handler (Create or Update via Swagger Tours API)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;

    if (!rankDisplay) {
      showToast('Please select a Rank / Level badge.', 'error');
      return;
    }
    if (!duration.trim()) {
      showToast('Duration of stay is required (e.g. 2 Nights / 3 Days).', 'error');
      return;
    }
    if (!tourType.trim()) {
      showToast('Tour category / type is required.', 'error');
      return;
    }
    if (!destination.trim()) {
      showToast('Destination title is required.', 'error');
      return;
    }
    if (!teamNeeded.trim()) {
      showToast('Qualification criteria is required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingTourId) {
        // Update existing tour package via PUT /api/admin/tours/:id
        await updateTourPackage(editingTourId, {
          rank,
          destination: destination.trim(),
          duration: duration.trim(),
          tourType: tourType.trim(),
          image: image.trim(),
          teamNeeded: teamNeeded.trim(),
          highlights: parsedHighlights,
          notes: `${tourType.trim()} • Criteria: ${teamNeeded.trim()}`
        });
        updateTour(editingTourId, {
          rank,
          destination: destination.trim(),
          duration: duration.trim(),
          tourType: tourType.trim(),
          image: image.trim(),
          teamNeeded: teamNeeded.trim(),
          highlights: parsedHighlights,
          notes: `${tourType.trim()} • Criteria: ${teamNeeded.trim()}`
        });
        setSelectedTour(null);
        setSelectedTourPackage(null);
        resetForm();
        onBack();
      } else {
        // Create new tour package via POST /api/admin/tours
        await addTourPackage({
          rank,
          destination: destination.trim(),
          duration: duration.trim(),
          tourType: tourType.trim(),
          image: image.trim(),
          teamNeeded: teamNeeded.trim(),
          highlights: parsedHighlights,
          notes: `${tourType.trim()} • Criteria: ${teamNeeded.trim()}`
        });
        resetForm();
        onBack();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Return to Leadership Tours"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Palmtree className="w-5 h-5 text-[#0d9488]" />
              {editingTourId ? 'Edit Tour Package' : 'Create Lifetime Tour Package'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingTourId
                ? `Updating package "${destination || editingTourId}". Save to update website catalog.`
                : 'Configure new leadership tour packages manually with custom specifications and drag & drop image.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editingTourId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
          >
            Back to Tours
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            {editingTourId ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingTourId ? 'Save & Update Package' : 'Publish Tour Package'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Card Input Fields on Left + Live Website Card Preview on Right ONLY */}
      <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Column (7 Cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {/* Form Fields Card */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0d9488]" />
                <h3 className="text-sm font-bold text-slate-900">
                  {editingTourId ? 'Edit Tour Specifications' : 'Tour Specifications & Inclusions'}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Manual Entry Only
              </span>
            </div>

            {/* Row 1: Rank / Level & Duration of Stay */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Rank / Level Badge: *
                </label>
                <select
                  value={rankDisplay}
                  onChange={e => handleRankChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-bold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs cursor-pointer"
                  required
                >
                  <option value="">Select Rank / Level *</option>
                  <option value="Ruby (Level 4)">Ruby (Level 4)</option>
                  <option value="Platinum (Level 5)">Platinum (Level 5)</option>
                  <option value="Diamond (Level 6)">Diamond (Level 6)</option>
                  <option value="Crown (Level 7)">Crown (Level 7)</option>
                  <option value="King (Level 8)">King (Level 8)</option>
                  <option value="Gold (Level 3)">Gold (Level 3)</option>
                  <option value="Silver (Level 2)">Silver (Level 2)</option>
                  <option value="Star (Level 1)">Star (Level 1)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">Appears on top-left of website tour card</p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Duration of Stay Badge: *
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="e.g. 2 Nights / 3 Days"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Shown on top-right teal pill</p>
              </div>
            </div>

            {/* Row 2: Tour Category Sub-heading & Destination Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tour Type / Subheading Category: *
                </label>
                <input
                  type="text"
                  value={tourType}
                  onChange={e => setTourType(e.target.value)}
                  placeholder="e.g. NATIONAL HILL RETREAT or TROPICAL BEACH RESORT"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs uppercase font-semibold"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Displayed in cyan/teal uppercase above destination name</p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Destination Title: *
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="e.g. Kasauli & Shimla or Goa Beachfront"
                  className="w-full px-3.5 py-2.5 text-xs font-bold bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Main heading shown in bold white on the card</p>
              </div>
            </div>

            {/* Row 3: Drag & Drop Image Upload */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Destination Image (Drag & Drop or Browse):
              </label>

              {image ? (
                /* Uploaded Image Preview & Actions */
                <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/70 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-28 h-20 rounded-xl overflow-hidden border border-slate-300 shadow-xs shrink-0 bg-slate-200">
                    <img
                      src={image}
                      alt="Uploaded Tour"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 text-center sm:text-left space-y-1">
                    <p className="text-xs font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Image Uploaded Successfully
                    </p>
                    <p className="text-[11px] text-slate-500">
                      High-resolution image rendered on the website preview card.
                    </p>
                    <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
                      <label className="text-xs font-bold text-teal-700 bg-white px-3 py-1.5 rounded-xl border border-teal-300 hover:bg-teal-50 cursor-pointer shadow-2xs transition-colors">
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
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Drag & Drop Dropzone */
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer ${isDragging
                    ? 'border-[#0d9488] bg-teal-50/60'
                    : 'border-slate-300 hover:border-teal-500 bg-slate-50/50 hover:bg-teal-50/20'
                    }`}
                  onClick={() => document.getElementById('tour-file-input')?.click()}
                >
                  <input
                    id="tour-file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0d9488] flex items-center justify-center shadow-xs border border-teal-200">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">
                        Drag & Drop destination image here, or{' '}
                        <span className="text-[#0d9488] underline">browse files</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Supports PNG, JPG, JPEG, WEBP up to 5MB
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

            {/* Row 4: Qualification Criteria */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Qualification Criteria (Team Volume / Rank Requirement): *
              </label>
              <input
                type="text"
                value={teamNeeded}
                onChange={e => setTeamNeeded(e.target.value)}
                placeholder="e.g. 5 Gold Leaders or 5 Ruby Leaders or 5 Platinum Leaders"
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Rendered in the gray criteria box on the tour card</p>
            </div>

            {/* Row 5: Tour Highlights */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  Tour Highlights Included (One item per line):
                </label>
                <span className="text-[10px] text-slate-400">
                  {parsedHighlights.length} {parsedHighlights.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={e => setHighlightsText(e.target.value)}
                placeholder={"4-Star Luxury Resort Stay\nPrivate Sunset Yacht Cruise\nAll Inclusive Gourmet Dining\nGrand Leadership Felicitation"}
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20 focus:outline-none transition-all shadow-xs font-mono resize-y"
              />
              <p className="text-[10px] text-slate-400 mt-1">Each line is rendered with a green checkmark on the card</p>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Reset Fields
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingTourId ? 'Save & Update Package' : 'Publish Tour Package'}</span>
            </button>
          </div>
        </form>

        {/* Right Preview Column (5 Cols) - Exact Website Tour Card Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-6 space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#0d9488]" />
                Live Website Trip Card Preview
              </span>
              <span className="text-[10px] font-bold text-[#0d9488] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                localhost:3001/ranks-rewards
              </span>
            </div>

            {/* The Exact Website Card Component */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-md hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden">
              {/* Tour Image Banner */}
              <div className="relative h-56 bg-slate-900 overflow-hidden group">
                {image ? (
                  <img
                    src={image}
                    alt={destination || 'Tour Destination'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-gradient-to-br from-slate-900 to-slate-800">
                    <Palmtree className="w-10 h-10 text-teal-400 mb-2 opacity-60" />
                    <span className="text-xs font-semibold text-slate-400">Drag & Drop Image to Preview</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                {/* Top Rank & Duration Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white font-black text-xs border border-white/20">
                    {rankDisplay || 'Rank Badge'}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#0d9488] text-white font-extrabold text-xs shadow">
                    {duration || 'Duration of Stay'}
                  </span>
                </div>

                {/* Bottom Destination Title */}
                <div className="absolute bottom-4 left-4 right-4 space-y-1">
                  <span className="text-xs font-bold text-[#5eead4] uppercase tracking-wider block">
                    {tourType || 'TOUR CATEGORY'}
                  </span>
                  <h4 className="text-2xl font-black text-white leading-tight">
                    {destination || 'Destination Name'}
                  </h4>
                </div>
              </div>

              {/* Tour Content */}
              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Criteria Badge */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1">
                    <span className="font-bold text-slate-500 block uppercase text-[10px]">
                      Qualification Criteria:
                    </span>
                    <span className="font-extrabold text-slate-900 block">
                      {teamNeeded || 'Requirements not specified yet'}
                    </span>
                  </div>

                  {/* Highlights List */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
                      Tour Highlights Included:
                    </span>
                    <ul className="space-y-1.5">
                      {parsedHighlights.length === 0 ? (
                        <li className="text-xs text-slate-400 italic">No highlights added yet</li>
                      ) : (
                        parsedHighlights.map((h, i) => (
                          <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0d9488] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>

                  {/* Progress Towards Tour */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Milestone Progress:</span>
                      <span className="text-slate-800">100% Configured</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full rounded-full bg-[#0d9488] transition-all duration-700"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Tour Action Button */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="w-full py-2.5 bg-teal-50 text-[#0d9488] border border-teal-200/80 rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />
                    <span>In Progress (Website View)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
