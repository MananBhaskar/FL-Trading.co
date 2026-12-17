'use client';

import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'dark' | 'glass' | 'white';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'dark',
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'rounded-2xl transition-all duration-300';

  const variantStyles = {
    dark: 'bg-[#082f49]/90 border border-[#0c4a6e]/30 text-white shadow-xl',
    glass: 'bg-[#082f49]/80 backdrop-blur-md border border-[#38bdf8]/30 text-white shadow-2xl',
    white: 'bg-white border border-slate-200 text-slate-900 shadow-lg',
  };

  const hoverStyle = hoverEffect
    ? 'hover:border-[#38bdf8] hover:shadow-2xl hover:-translate-y-1'
    : '';

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
