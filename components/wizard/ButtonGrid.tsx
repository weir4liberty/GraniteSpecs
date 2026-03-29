'use client';

import { cn } from '@/lib/cn';

interface Option {
  value: string;
  label: string;
  description?: string;
  icon?: string;
}

interface ButtonGridProps {
  options: readonly Option[];
  selected?: string | null;
  onSelect: (value: string) => void;
  columns?: 1 | 2;
}

export function ButtonGrid({
  options,
  selected,
  onSelect,
  columns = 2,
}: ButtonGridProps) {
  return (
    <div
      className={cn(
        'grid gap-3 w-full',
        columns === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
      )}
    >
      {options.map((opt) => {
        const isSelected = selected === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={cn(
              'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
              'min-h-[72px] transition-all duration-150 touch-manipulation select-none',
              'active:scale-[0.98]',
              isSelected
                ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/10'
                : 'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700'
            )}
          >
            {opt.icon && (
              <span className="text-2xl leading-none mt-0.5 shrink-0">{opt.icon}</span>
            )}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-base leading-snug">{opt.label}</div>
              {opt.description && (
                <div
                  className={cn(
                    'text-sm mt-1 leading-snug',
                    isSelected ? 'text-amber-400/80' : 'text-slate-400'
                  )}
                >
                  {opt.description}
                </div>
              )}
            </div>
            {isSelected && (
              <span className="text-amber-400 text-xl shrink-0 ml-2">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
