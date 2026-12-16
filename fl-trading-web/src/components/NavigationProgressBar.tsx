'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function NavigationProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  // Complete progress bar when route transition finishes
  useEffect(() => {
    if (visible) {
      setProgress(100);
      const timer = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  useEffect(() => {
    let t1: NodeJS.Timeout;
    let t2: NodeJS.Timeout;

    const startProgress = () => {
      setVisible(true);
      setProgress(25);
      t1 = setTimeout(() => setProgress(65), 100);
      t2 = setTimeout(() => setProgress(85), 300);
    };

    // Listen for clicks on any internal link
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (
        href &&
        href.startsWith('/') &&
        !href.startsWith('//') &&
        !href.startsWith('/#') &&
        !target.getAttribute('download') &&
        target.getAttribute('target') !== '_blank'
      ) {
        const cleanHref = href.split('?')[0].split('#')[0] || '/';
        const cleanCurrent = (pathname || '/').split('?')[0].split('#')[0] || '/';
        if (cleanHref !== cleanCurrent) {
          startProgress();
        }
      }
    };

    const handleCustomRouteStart = () => {
      startProgress();
    };

    document.addEventListener('click', handleLinkClick, { capture: true });
    window.addEventListener('app:navigation-start', handleCustomRouteStart);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.removeEventListener('click', handleLinkClick, { capture: true });
      window.removeEventListener('app:navigation-start', handleCustomRouteStart);
    };
  }, [pathname]);

  if (!visible && progress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[99999] pointer-events-none transition-opacity duration-300 ease-out"
      style={{
        opacity: visible ? 1 : 0,
        height: '2.5px',
      }}
    >
      <div
        className="h-full bg-gradient-to-r from-[#2dd4bf] via-[#14b8a6] to-[#044841] shadow-[0_0_10px_#2dd4bf,0_0_5px_#14b8a6]"
        style={{
          width: `${progress}%`,
          transition: progress === 100 ? 'width 150ms ease-out' : 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
    </div>
  );
}
