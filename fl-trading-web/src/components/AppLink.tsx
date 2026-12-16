'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import type { LinkProps } from 'next/link';

type AppLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children?: React.ReactNode;
  };

/**
 * Shared Link wrapper that uses `router.push` on click instead of `next/link`
 * to completely disable automatic and on-hover `?_rsc=` prefetching.
 */
export default function AppLink({
  href,
  replace,
  scroll = true,
  prefetch: _prefetch,
  onClick,
  target,
  ...props
}: AppLinkProps) {
  const router = useRouter();
  const hrefStr = typeof href === 'string' ? href : href.pathname || '/';

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    }
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      target === '_blank' ||
      /^(https?:|mailto:|tel:)/.test(hrefStr)
    ) {
      return;
    }

    e.preventDefault();
    if (replace) {
      router.replace(hrefStr, { scroll });
    } else {
      router.push(hrefStr, { scroll });
    }
  };

  return <a href={hrefStr} target={target} onClick={handleClick} {...props} />;
}
