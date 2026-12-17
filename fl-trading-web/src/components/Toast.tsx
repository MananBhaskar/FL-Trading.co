import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Toast = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />,
    info: <Info className="w-5 h-5 text-cyan-300 shrink-0" />
  };

  const bgStyles = {
    success: 'bg-[#082f49] border-[#10b981] text-emerald-50',
    error: 'bg-[#3b1219] border-[#f43f5e] text-rose-50',
    info: 'bg-[#0c4a6e] border-[#0c4a6e] text-cyan-50'
  };

  const toastType = (toast.type as 'success' | 'error' | 'info') || 'info';

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-[9999] animate-bounce duration-300 sm:max-w-md sm:w-full">
      <div className={`flex items-center gap-3 p-4 rounded-2xl border shadow-2xl shadow-black/40 backdrop-blur-md ${bgStyles[toastType] || bgStyles.info}`}>
        {icons[toastType] || icons.info}
        <div className="text-sm font-semibold flex-1 leading-snug">
          {toast.message}
        </div>
      </div>
    </div>
  );
};

