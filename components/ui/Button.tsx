'use client';

import { cn } from '@/lib/cn';
import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  selected = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 select-none touch-manipulation',
        // Size
        size === 'sm' && 'h-10 px-4 text-sm',
        size === 'md' && 'h-15 px-5 text-base min-h-[60px]',
        size === 'lg' && 'h-20 px-6 text-lg min-h-[80px]',
        // Variant
        variant === 'primary' &&
          'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-900 shadow-lg shadow-amber-500/20',
        variant === 'secondary' && [
          'bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-100 border border-slate-700',
          selected && 'bg-amber-500/20 border-amber-500 text-amber-300 hover:bg-amber-500/30',
        ],
        variant === 'ghost' &&
          'bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-100',
        variant === 'danger' &&
          'bg-red-600 hover:bg-red-500 active:bg-red-700 text-white',
        // Disabled
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
