'use client';

import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'teal' | 'mint' | 'gold' | 'dark' | 'outline' | 'rose';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'teal',
  size = 'md',
  icon,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 font-bold uppercase tracking-wider rounded-full select-none';

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  const variantStyles = {
    teal: 'bg-[#14b8a6]/20 text-[#2dd4bf] border border-[#2dd4bf]/40',
    mint: 'bg-[#04433d] text-[#5eead4] border border-[#14b8a6]/40',
    gold: 'bg-amber-400/20 text-amber-300 border border-amber-400/40',
    dark: 'bg-[#011d1a]/80 text-teal-200 border border-[#0d9488]/30',
    outline: 'bg-transparent text-teal-200 border border-[#14b8a6]/40',
    rose: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
  };

  return (
    <span
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
