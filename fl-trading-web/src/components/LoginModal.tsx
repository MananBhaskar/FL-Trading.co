'use client';

import React, { useState, useEffect } from 'react';
import { X, Lock, ShieldCheck, UserCheck, Sparkles, ArrowRight, Phone, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from './ui/Button';

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { setCurrentPage, login, showToast, companyInfo } = useApp();
  const [associateId, setAssociateId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preventAutofill, setPreventAutofill] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setError(null);
      setPreventAutofill(true);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const success = await login({ associateId: associateId.trim(), password });
    setLoading(false);
    if (success) {
      onClose();
    } else {
      setError('Invalid Associate ID or credentials.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#022421] border border-[#14b8a6]/40 rounded-3xl shadow-2xl text-white overflow-hidden my-8">
        {/* Top Accent Gradient Bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#2dd4bf] via-[#14b8a6] to-[#044841]" />

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-[#0d9488]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0d9488]/20 border border-[#2dd4bf]/40 flex items-center justify-center text-[#2dd4bf]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                Associate Portal Login
              </h3>
              <p className="text-[11px] text-teal-300/80">
                {companyInfo.name} 5×5 Matrix Member Desk
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Login Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold flex items-center justify-between">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-rose-300 hover:text-white text-[11px] underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-teal-200 mb-1.5">
                Associate ID / Mobile / Email
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="associate_modal_identifier"
                  required
                  value={associateId}
                  onChange={(e) => setAssociateId(e.target.value)}
                  onFocus={() => setPreventAutofill(false)}
                  onMouseDown={() => setPreventAutofill(false)}
                  readOnly={preventAutofill}
                  autoComplete="off"
                  placeholder="Enter ID / Mobile / Email"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#011d1a] border border-[#0d9488]/40 text-white placeholder-teal-600 focus:outline-none focus:border-[#2dd4bf] text-xs font-mono placeholder:font-sans"
                />
                <UserCheck className="w-4 h-4 text-teal-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                  Account Password
                </label>
                <button
                  type="button"
                  onClick={() => showToast('Password reset link sent to registered mobile/email.', 'info')}
                  className="text-[10px] text-[#5eead4] hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="associate_modal_secret"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPreventAutofill(false)}
                  onMouseDown={() => setPreventAutofill(false)}
                  readOnly={preventAutofill}
                  autoComplete="new-password"
                  placeholder="Enter Password"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-[#011d1a] border border-[#0d9488]/40 text-white placeholder-teal-600 focus:outline-none focus:border-[#2dd4bf] text-xs font-mono placeholder:font-sans"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 pl-3 flex items-center justify-center text-teal-400 hover:text-teal-200 focus:outline-none cursor-pointer z-10 select-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              Login
            </Button>
          </form>

          {/* New Member Registration Prompt */}
          <div className="p-3.5 rounded-xl bg-[#011816] border border-[#14b8a6]/20 text-center space-y-1.5">
            <p className="text-xs text-teal-200">
              New to {companyInfo.name}?
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                setCurrentPage('register');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#5eead4] hover:text-white uppercase tracking-wider underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2dd4bf]" />
              <span>Start ₹0 Free Registration Now</span>
            </button>
          </div>
        </div>

        {/* Modal Footer / Trust Note */}
        <div className="px-6 py-3 bg-[#011a18] border-t border-[#0d9488]/30 flex items-center justify-between text-[10px] text-teal-300/70">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            256-Bit SSL Encrypted
          </span>
          <span>Sunday Midnight Closing Support</span>
        </div>
      </div>
    </div>
  );
};
