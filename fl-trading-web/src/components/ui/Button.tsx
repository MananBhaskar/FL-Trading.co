'use client';

import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      icon,
      iconPosition = 'left',
      loading = false,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-bold tracking-wider rounded-xl transition-all duration-200 cursor-pointer select-none disabled:opacity-60 disabled:cursor-not-allowed uppercase';

    const sizeStyles = {
      sm: 'text-[11px] px-3 py-1.5 gap-1.5',
      md: 'text-xs px-4 py-2.5 gap-2',
      lg: 'text-xs sm:text-sm px-6 py-3.5 gap-2.5',
    };

    const variantStyles = {
      primary:
        'bg-gradient-to-r from-[#14b8a6] via-[#0d9488] to-[#045048] hover:from-[#2dd4bf] hover:to-[#14b8a6] text-white hover:text-[#022421] shadow-lg shadow-teal-950/50 border border-[#2dd4bf]/40 transform hover:-translate-y-0.5',
      secondary:
        'bg-[#032e29] hover:bg-[#064a42] text-teal-100 hover:text-white border border-[#14b8a6]/40 shadow-sm',
      outline:
        'bg-transparent hover:bg-[#032e29]/70 text-teal-200 hover:text-white border border-[#0d9488]/50 hover:border-[#2dd4bf]',
      ghost:
        'bg-transparent hover:bg-[#06423c]/50 text-teal-200 hover:text-white border border-transparent',
      gold:
        'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black shadow-lg shadow-amber-950/40 border border-amber-300 transform hover:-translate-y-0.5',
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${widthStyle} ${className}`}
        {...props}
      >
        {loading && (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
        )}
        {!loading && icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
        {!loading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
