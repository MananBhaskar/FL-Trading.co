'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Palmtree,
  Sparkles,
  MapPin,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  Globe,
  Plus,
  UploadCloud,
  Trash2,
  Edit2,
  X,
  AlertCircle
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { RankType, TourQualification, TourPackage } from '../types';

interface CreateTourViewProps {
  onBack: () => void;
}

const getTourType = (tour: TourQualification) => {
  if (tour.tourType && tour.tourType.trim()) return tour.tourType.trim();
  if (tour.notes && tour.notes.includes('• Criteria:')) {
    return tour.notes.split('• Criteria:')[0].trim();
  }
  return tour.notes || 'NATIONAL LEADERSHIP RETREAT';
};

const getTeamNeeded = (tour: TourQualification) => {
  if (tour.teamNeeded && tour.teamNeeded.trim()) return tour.teamNeeded.trim();
  if (tour.notes && tour.notes.includes('• Criteria:')) {
    return tour.notes.split('• Criteria:')[1].trim();
  }
  return '5 Direct Leaders';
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
    default: return `${r} (Level 1)`;
  }
};

export const CreateTourView: React.FC<CreateTourViewProps> = ({ onBack }) => {
  const {
    tours,
    tourPackages,
    addTour,
    updateTour,
    deleteTour,
    addTourPackage,
    updateTourPackage,
    deleteTourPackage,
    showToast,
    selectedTour,
    setSelectedTour,
    selectedTourPackage,
    setSelectedTourPackage
  } = useAdmin();
  const formRef = useRef<HTMLDivElement>(null);

  // Form State - Pre-populated if selectedTourPackage or selectedTour exists
  const initialTour = selectedTourPackage || selectedTour;
  const [editingTourId, setEditingTourId] = useState<string | null>(
    selectedTourPackage ? selectedTourPackage.id : (selectedTour ? selectedTour.id : null)
  );
  const [rank, setRank] = useState<RankType>(initialTour ? initialTour.rank : 'Ruby');
  const [rankDisplay, setRankDisplay] = useState(
    initialTour ? getRankDisplay(initialTour.rank) : 'Ruby (Level 4)'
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
  const [image, setImage] = useState<string>(initialTour ? initialTour.image || '' : '');
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Automatically sync whenever selectedTourPackage or selectedTour changes in AdminContext
  useEffect(() => {
    if (selectedTourPackage) {
      setEditingTourId(selectedTourPackage.id);
      setRank(selectedTourPackage.rank);
      setRankDisplay(getRankDisplay(selectedTourPackage.rank));
      setDuration(selectedTourPackage.duration || '');
      setTourType(selectedTourPackage.tourType);
      setDestination(selectedTourPackage.destination || '');
      setTeamNeeded(selectedTourPackage.teamNeeded);
      setImage(selectedTourPackage.image || '');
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
      setTourType(getTourType(selectedTour));
      setDestination(selectedTour.destination || '');
      setTeamNeeded(getTeamNeeded(selectedTour));
      setImage(selectedTour.image || '');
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

  const handleRankChange = (selectedRankDisplay: string) => {
    setRankDisplay(selectedRankDisplay);
    if (selectedRankDisplay.includes('Ruby')) setRank('Ruby');
    else if (selectedRankDisplay.includes('Platinum')) setRank('Platinum');
    else if (selectedRankDisplay.includes('Diamond')) setRank('Diamond');
    else if (selectedRankDisplay.includes('Crown')) setRank('Crown');
    else if (selectedRankDisplay.includes('King')) setRank('King');
    else if (selectedRankDisplay.includes('Gold')) setRank('Gold');
    else if (selectedRankDisplay.includes('Silver')) setRank('Silver');
    else setRank('Star');
  };

  // Reset form to blank create state
  const resetForm = () => {
    setEditingTourId(null);
    setSelectedTour(null);
    setSelectedTourPackage(null);
    setRank('Ruby');
    setRankDisplay('Ruby (Level 4)');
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

  // Start Editing an Existing Tour Package
  const handleStartEdit = (pkg: TourPackage | TourQualification) => {
    setEditingTourId(pkg.id);
    if ('tourType' in pkg && pkg.tourType) {
      setSelectedTourPackage(pkg as TourPackage);
    }
    setRank(pkg.rank);
    setRankDisplay(getRankDisplay(pkg.rank));
    setDuration(pkg.duration || '');
    setTourType(pkg.tourType || '');
    setDestination(pkg.destination || '');
    setTeamNeeded(pkg.teamNeeded || '');
    setImage(pkg.image || '');
    setHighlightsText(
      pkg.highlights && pkg.highlights.length > 0
        ? pkg.highlights.join('\n')
        : '4-Star Resort Stay\nAll Inclusive Gourmet Dining\nLeadership Recognition Dinner'
    );

    // Scroll smoothly to form
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(`Editing tour "${pkg.destination}"`, 'info');
  };

  // Delete Tour Package
  const handleDeleteTour = (pkg: TourPackage | TourQualification) => {
    if (confirm(`Are you sure you want to delete tour package "${pkg.destination}"?`)) {
      deleteTourPackage(pkg.id);
      deleteTour(pkg.id);
      if (editingTourId === pkg.id) {
        resetForm();
      }
    }
  };

  // Submit Handler (Create or Update)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!destination.trim()) {
      showToast('Destination title is required.', 'error');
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
    if (!teamNeeded.trim()) {
      showToast('Qualification criteria is required.', 'error');
      return;
    }

    if (editingTourId) {
      // Update existing tour package & tour
      updateTourPackage(editingTourId, {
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
      // Create new tour package & tour
      addTourPackage({
        rank,
        destination: destination.trim(),
        duration: duration.trim(),
        tourType: tourType.trim(),
        image: image.trim(),
        teamNeeded: teamNeeded.trim(),
        highlights: parsedHighlights,
        notes: `${tourType.trim()} • Criteria: ${teamNeeded.trim()}`
      });
      addTour({
        associateId: 'ALL-LEADERS',
        associateName: 'All Qualified Associates',
        rank,
        destination: destination.trim(),
        duration: duration.trim(),
        qualifiedDate: 'Lifetime Validity',
        status: 'Qualified',
        notes: `${tourType.trim()} • Criteria: ${teamNeeded.trim()}`,
        tourType: tourType.trim(),
        image: image.trim(),
        teamNeeded: teamNeeded.trim(),
        highlights: parsedHighlights
      });
      resetForm();
      onBack();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Return to Tours & Rewards"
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
                ? `Updating package "${destination || editingTourId}". Save to update website ledger.`
                : 'Configure new leadership tour packages manually with custom drag & drop image and qualification rules.'}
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
            Back to Catalog
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
          >
            {editingTourId ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingTourId ? 'Save & Update Package' : 'Publish Tour Package'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form on Left, Website Card Preview on Right */}
      <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Column (7 Cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {/* Form Fields Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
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
                  className="w-full px-3.5 py-2.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none cursor-pointer"
                >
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
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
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
                  placeholder="e.g. NATIONAL HILL RETREAT"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none uppercase font-semibold"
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
                  placeholder="e.g. Kasauli & Shimla"
                  className="w-full px-3.5 py-2.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Main heading shown in bold white on the card</p>
              </div>
            </div>

            {/* Row 3: Drag & Drop Image Upload (Replaces text URL) */}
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
                  className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer ${
                    isDragging
                      ? 'border-[#0d9488] bg-teal-50/60'
                      : 'border-slate-300 hover:border-teal-500 bg-slate-50/50 hover:bg-teal-50/20'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0d9488] flex items-center justify-center shadow-xs border border-teal-200">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-teal-700 hover:underline cursor-pointer">
                        Click to browse image file
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-xs text-slate-500"> or drag and drop image here</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Supports high-resolution PNG, JPG, JPEG, WEBP up to 5MB
                    </p>
                  </div>
                </div>
              )}

              {imageError && (
                <div className="flex items-center gap-1.5 text-xs text-rose-600 mt-2 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{imageError}</span>
                </div>
              )}
            </div>

            {/* Row 4: Qualification Criteria */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Qualification Criteria: *
              </label>
              <input
                type="text"
                value={teamNeeded}
                onChange={e => setTeamNeeded(e.target.value)}
                placeholder="e.g. 5 Gold Leaders"
                className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Rendered inside the &ldquo;QUALIFICATION CRITERIA:&rdquo; grey box on the website card
              </p>
            </div>

            {/* Row 5: Tour Highlights Included */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 block">
                  Tour Highlights Included (One item per line): *
                </label>
                <span className="text-[10px] text-[#0d9488] font-bold">
                  {parsedHighlights.length} highlights defined
                </span>
              </div>
              <textarea
                value={highlightsText}
                onChange={e => setHighlightsText(e.target.value)}
                rows={4}
                placeholder="4-Star Resort Stay&#10;Heritage Toy Train Ride&#10;Mall Road Shimla & Sunset Point&#10;Leadership Gala Dinner"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#0d9488] focus:bg-white outline-none leading-relaxed"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Each line will render with a green checkmark (✓) under &ldquo;TOUR HIGHLIGHTS INCLUDED:&rdquo;
              </p>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={editingTourId ? resetForm : handleBack}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer"
            >
              {editingTourId ? 'Cancel Edit' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                {/* Top Rank & Duration Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white font-black text-xs border border-white/20">
                    {rankDisplay || `${rank} (Level)`}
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

      {/* Complete CRUD Section: All Published Tour Packages Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Palmtree className="w-4 h-4 text-[#0d9488]" />
              Configured Tour Packages Ledger ({tourPackages.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live catalogue of lifetime tour packages. Click Edit to load into the form above, or Delete to remove.
            </p>
          </div>
          <span className="text-xs font-bold text-[#0d9488] bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            CRUD Managed
          </span>
        </div>

        {tourPackages.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Palmtree className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="font-semibold text-slate-600 text-sm">No tour packages configured yet</p>
            <p className="text-xs text-slate-400 mt-0.5">Use the form above to add your first tour package.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-600 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5 w-12 text-center">#</th>
                  <th className="p-3.5 min-w-[200px]">Package & Destination</th>
                  <th className="p-3.5">Rank Perk</th>
                  <th className="p-3.5">Duration</th>
                  <th className="p-3.5">Qualification Criteria</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {tourPackages.map((pkg, idx) => (
                  <tr
                    key={pkg.id}
                    className={`transition-colors hover:bg-slate-50/80 ${
                      editingTourId === pkg.id ? 'bg-teal-50/60' : ''
                    }`}
                  >
                    <td className="p-3.5 text-center font-mono text-slate-400 text-xs">
                      {idx + 1}
                    </td>

                    {/* Image & Destination */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                          {pkg.image ? (
                            <img
                              src={pkg.image}
                              alt={pkg.destination}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                              <Palmtree className="w-4 h-4 text-teal-600" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{pkg.destination}</p>
                          <p className="text-[10px] text-teal-700 font-semibold uppercase truncate">
                            {pkg.tourType || 'Leadership Tour'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Rank Badge */}
                    <td className="p-3.5 whitespace-nowrap">
                      <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-900 border-amber-200">
                        {pkg.rank}
                      </span>
                    </td>

                    {/* Duration */}
                    <td className="p-3.5 whitespace-nowrap font-semibold text-slate-700">
                      {pkg.duration}
                    </td>

                    {/* Qualification Criteria */}
                    <td className="p-3.5 font-medium text-slate-600">
                      {pkg.teamNeeded || '5 Direct Leaders'}
                    </td>

                    {/* Status */}
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Configured
                      </span>
                    </td>

                    {/* Actions: Edit & Delete */}
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(pkg)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 cursor-pointer flex items-center gap-1 transition-colors"
                          title="Edit this tour package"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTour(pkg)}
                          className="px-2 py-1 rounded-lg text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer flex items-center transition-colors"
                          title="Delete tour package"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
