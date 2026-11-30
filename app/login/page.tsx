'use client';

import { useEffect } from 'react';
import { getWebsiteOrigin } from '../utils/websiteNavigation';

export default function LoginPage() {
  useEffect(() => {
    const websiteOrigin = getWebsiteOrigin();
    window.location.replace(`${websiteOrigin}/login`);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#021d1a] text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-teal-500/30 border-t-teal-400 rounded-full animate-spin" />
        <p className="text-xs font-bold text-teal-300 tracking-wider uppercase">Redirecting to Public Website Login...</p>
      </div>
    </div>
  );
}
