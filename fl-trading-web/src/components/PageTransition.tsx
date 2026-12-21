'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SCROLL_STORAGE_KEY = 'ssh_scroll_positions';

function readScrollMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveScrollForPath(path: string, y: number) {
  if (typeof window === 'undefined' || !path) return;
  try {
    const map = readScrollMap();
    map[path] = y;
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function getScrollForPath(path: string): number | null {
  const map = readScrollMap();
  return typeof map[path] === 'number' ? map[path] : null;
}

function scrollInstant(y: number) {
  if (typeof window === 'undefined') return;
  const originalScroll = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, y);
  document.documentElement.style.scrollBehavior = originalScroll;
}

function isGoogleTranslateActive(): boolean {
  if (typeof document === 'undefined') return false;
  const docLang = document.documentElement.lang;
  if (docLang === 'hi' || docLang === 'pa') return true;
  if (document.documentElement.classList.contains('translated-ltr') || document.documentElement.classList.contains('translated-rtl')) {
    return true;
  }
  return /(?:^|;\s*)googtrans=\/en\/(?:hi|pa)(?:;|$)/.test(document.cookie);
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const prevPathnameRef = useRef(pathname);
  const isTransitioningRef = useRef(false);
  const navigatingLockRef = useRef(false);
  const isRestoringRef = useRef(false);
  const isBackNavRef = useRef(false);
  const cleanupRestoreRef = useRef<(() => void) | null>(null);

  // Track navigation intent (forward vs back) and continuously snapshot scroll position
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = () => {
      if (!isTransitioningRef.current && !navigatingLockRef.current && !isRestoringRef.current) {
        saveScrollForPath(prevPathnameRef.current, window.scrollY);
      }
    };

    const handleNavigationStart = () => {
      isBackNavRef.current = false;
      saveScrollForPath(prevPathnameRef.current, window.scrollY);
      navigatingLockRef.current = true;
    };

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
        if (cleanHref !== prevPathnameRef.current) {
          isBackNavRef.current = false;
          saveScrollForPath(prevPathnameRef.current, window.scrollY);
          navigatingLockRef.current = true;
        }
      }
    };

    const handleBackNavigation = () => {
      isBackNavRef.current = true;
      navigatingLockRef.current = true;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('app:navigation-start', handleNavigationStart);
    window.addEventListener('app:back-navigation', handleBackNavigation);
    window.addEventListener('popstate', handleBackNavigation);
    document.addEventListener('click', handleLinkClick, { capture: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('app:navigation-start', handleNavigationStart);
      window.removeEventListener('app:back-navigation', handleBackNavigation);
      window.removeEventListener('popstate', handleBackNavigation);
      document.removeEventListener('click', handleLinkClick, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      // Cancel any ongoing scroll restore observer from a prior navigation
      if (cleanupRestoreRef.current) {
        cleanupRestoreRef.current();
        cleanupRestoreRef.current = null;
      }

      if (!navigatingLockRef.current && !isBackNavRef.current) {
        saveScrollForPath(prevPathnameRef.current, window.scrollY);
      }

      prevPathnameRef.current = pathname;

      // When Google Translate (Hindi/Punjabi) is active, avoid holding a stale
      // translated DOM snapshot across a 100ms timeout or running ResizeObserver reflow loops.
      if (isGoogleTranslateActive()) {
        isBackNavRef.current = false;
        isTransitioningRef.current = false;
        navigatingLockRef.current = false;
        setIsTransitioning(false);
        setDisplayChildren(children);
        scrollInstant(0);
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      const wasBack = isBackNavRef.current;

      const timer = setTimeout(() => {
        isBackNavRef.current = false;
        setDisplayChildren(children);

        if (typeof window !== 'undefined') {
          if (wasBack) {
            const savedY = getScrollForPath(pathname);
            if (savedY !== null && savedY > 0) {
              // Wait for React commit & layout paint, then restore exact position
              // and keep aligned briefly while async page data finishes expanding layout
              isRestoringRef.current = true;
              let cancelled = false;
              let observer: ResizeObserver | null = null;
              let timeoutId: ReturnType<typeof setTimeout> | null = null;

              const cancelRestore = () => {
                if (cancelled) return;
                cancelled = true;
                isRestoringRef.current = false;
                observer?.disconnect();
                if (timeoutId) clearTimeout(timeoutId);
                window.removeEventListener('wheel', cancelRestore);
                window.removeEventListener('touchstart', cancelRestore);
                window.removeEventListener('pointerdown', cancelRestore);
                window.removeEventListener('keydown', cancelRestore);
              };

              cleanupRestoreRef.current = cancelRestore;

              window.addEventListener('wheel', cancelRestore, { passive: true });
              window.addEventListener('touchstart', cancelRestore, { passive: true });
              window.addEventListener('pointerdown', cancelRestore, { passive: true });
              window.addEventListener('keydown', cancelRestore, { passive: true });

              requestAnimationFrame(() => {
                if (cancelled) return;
                scrollInstant(savedY);

                if (containerRef.current && typeof ResizeObserver !== 'undefined') {
                  observer = new ResizeObserver(() => {
                    if (cancelled) return;
                    if (Math.abs(window.scrollY - savedY) > 4) {
                      scrollInstant(savedY);
                    }
                  });
                  observer.observe(containerRef.current);
                }

                timeoutId = setTimeout(cancelRestore, 1200);
              });
            }
          } else {
            scrollInstant(0);
          }
        }

        isTransitioningRef.current = false;
        navigatingLockRef.current = false;
        setIsTransitioning(false);
      }, 100);

      return () => clearTimeout(timer);
    } else {
      setDisplayChildren(children);
    }
  }, [pathname, children]);

  return (
    <div
      ref={containerRef}
      className={`flex-1 w-full flex flex-col transition-all duration-200 ease-out ${
        isTransitioning
          ? 'opacity-0 translate-y-1 will-change-[opacity,transform]'
          : 'opacity-100'
      }`}
    >
      {displayChildren}
    </div>
  );
}
