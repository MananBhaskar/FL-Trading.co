'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';

export type SupportedLanguage = 'en' | 'hi' | 'pa';

interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  shortLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', shortLabel: 'EN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', shortLabel: 'हि' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', shortLabel: 'ਪੰ' },
];

const STORAGE_KEY = 'ssh_language';
const EVENT_NAME = 'ssh-language-change';

/**
 * Guard React 19 DOM reconciliation against Google Translate / browser translation
 * extensions that wrap or reparent text nodes inside <font> tags.
 */
export function installDomTranslateGuard() {
  if (typeof window === 'undefined' || typeof Node === 'undefined') return;
  const proto = Node.prototype as unknown as { __fltTranslateGuardInstalled?: boolean };
  if (proto.__fltTranslateGuardInstalled) return;
  proto.__fltTranslateGuardInstalled = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child && child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

if (typeof window !== 'undefined') {
  installDomTranslateGuard();
}

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
    __sshGoogleTranslateLoaded?: boolean;
  }
}

function getCookieLang(): SupportedLanguage | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return null;
  const val = decodeURIComponent(match[1]);
  const parts = val.split('/');
  const target = parts[parts.length - 1];
  if (target === 'hi' || target === 'pa' || target === 'en') {
    return target;
  }
  return null;
}

function getCookieDomains(hostname: string): string[] {
  const parts = hostname.split('.').filter(Boolean);
  const domains = new Set<string>();
  if (hostname) {
    domains.add(hostname);
    domains.add(`.${hostname}`);
  }
  // Include parent/root domain (e.g. for www.flthub.net -> flthub.net and .flthub.net)
  if (parts.length >= 2) {
    const root = parts.slice(-2).join('.');
    domains.add(root);
    domains.add(`.${root}`);
  }
  return Array.from(domains);
}

function setGoogTransCookie(lang: SupportedLanguage) {
  if (typeof document === 'undefined') return;
  const hostname = window.location.hostname;
  const isLocal = !hostname || hostname === 'localhost' || hostname === '127.0.0.1';
  const domains = isLocal ? [] : getCookieDomains(hostname);

  if (lang === 'en') {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    for (const d of domains) {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${d}`;
    }
    return;
  }

  const value = `/en/${lang}`;
  document.cookie = `googtrans=${value}; path=/`;
  for (const d of domains) {
    document.cookie = `googtrans=${value}; path=/; domain=${d}`;
  }
}

function triggerGoogleTranslateCombo(lang: SupportedLanguage, attemptsLeft = 20) {
  if (typeof document === 'undefined') return;
  const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (select) {
    select.value = lang === 'en' ? '' : lang;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  if (attemptsLeft > 0) {
    setTimeout(() => triggerGoogleTranslateCombo(lang, attemptsLeft - 1), 150);
  } else if (lang !== 'en') {
    window.location.reload();
  }
}

export function GoogleTranslateBootstrap() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    installDomTranslateGuard();

    const saved = (localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null) || getCookieLang() || 'en';
    if (saved !== 'en') {
      setGoogTransCookie(saved);
      document.documentElement.lang = saved;
    }

    if (window.__sshGoogleTranslateLoaded) return;
    window.__sshGoogleTranslateLoaded = true;

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      const container = document.getElementById('google_translate_element');
      if (!container || container.childElementCount > 0) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,hi,pa',
          autoDisplay: false,
        },
        'google_translate_element'
      );

      const active = (localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null) || getCookieLang() || 'en';
      if (active !== 'en') {
        triggerGoogleTranslateCombo(active);
      }
    };

    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div
      id="google_translate_element"
      className="fixed -left-[9999px] -top-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
      aria-hidden="true"
      suppressHydrationWarning
    />
  );
}

interface LanguageSelectorProps {
  variant?: 'compact' | 'drawer';
  onSelect?: () => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
  onSelect,
}) => {
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('en');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const initial =
      (typeof window !== 'undefined'
        ? (localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null)
        : null) ||
      getCookieLang() ||
      'en';
    setCurrentLang(initial);

    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<SupportedLanguage>;
      if (custom.detail) setCurrentLang(custom.detail);
    };
    window.addEventListener(EVENT_NAME, handleSync);
    return () => window.removeEventListener(EVENT_NAME, handleSync);
  }, []);

  const handleChangeLanguage = (lang: SupportedLanguage) => {
    onSelect?.();
    if (lang === currentLang) return;

    const previousLang = currentLang;
    setCurrentLang(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    setGoogTransCookie(lang);
    document.documentElement.lang = lang;
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: lang }));

    if (previousLang !== 'en') {
      // Reload once when leaving or switching between translated DOM states (hi <-> pa or -> en)
      // so Google Translate always translates a pristine React DOM without double-wrapping <font> nodes.
      window.location.reload();
      return;
    }

    triggerGoogleTranslateCombo(lang);
  };

  if (variant === 'drawer') {
    return (
      <div className="notranslate space-y-1.5" translate="no">
        <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-400/80 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-[#38bdf8]" />
          <span>Language / भाषा / ਭਾਸ਼ਾ</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = opt.code === currentLang;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => handleChangeLanguage(opt.code)}
                className={`px-2.5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isActive
                    ? 'bg-[#0c4a6e] text-white border-[#38bdf8] shadow-md'
                    : 'bg-white/5 text-sky-100 border-sky-500/30 hover:bg-white/10'
                }`}
              >
                <span>{opt.nativeLabel}</span>
                <span className="text-[9px] opacity-75 uppercase">{opt.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const activeOption = LANGUAGE_OPTIONS.find((opt) => opt.code === currentLang) || LANGUAGE_OPTIONS[0];

  return (
    <div
      ref={dropdownRef}
      className="relative inline-block shrink-0 notranslate"
      translate="no"
    >
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={dropdownOpen}
        aria-label="Select Language"
        title="Switch Language (English / हिन्दी / ਪੰਜਾਬੀ)"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-sky-500/30 hover:border-[#38bdf8]/60 text-sky-100 text-xs font-extrabold transition-all cursor-pointer select-none shadow-sm"
      >
        <Globe className="w-3.5 h-3.5 text-[#38bdf8]" />
        <span>{activeOption.shortLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-sky-300 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {dropdownOpen && (
        <div
          role="listbox"
          aria-label="Language options"
          className="absolute right-0 mt-2 w-40 rounded-2xl bg-[#0c4a6e]/95 backdrop-blur-xl border border-sky-500/30 shadow-2xl py-1.5 z-50 animate-fadeIn"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = opt.code === currentLang;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setDropdownOpen(false);
                  handleChangeLanguage(opt.code);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0c4a6e]/30 text-[#7dd3fc]'
                    : 'text-sky-100/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{opt.nativeLabel}</span>
                  <span className="text-[10px] opacity-60 uppercase">{opt.shortLabel}</span>
                </span>
                {isActive && <Check className="w-3.5 h-3.5 text-[#38bdf8]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
