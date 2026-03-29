'use client';

import { NH_COUNTIES } from '@/lib/constants';
import { cn } from '@/lib/cn';

interface Props {
  selected: string | null;
  onSelect: (county: string) => void;
}

export function StepCounty({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select County</h2>
      <p className="text-slate-400 mb-6">Which county is your job located in?</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {NH_COUNTIES.map((county) => (
          <button
            key={county}
            onClick={() => onSelect(county)}
            className={cn(
              'h-16 px-4 rounded-2xl border-2 font-bold text-base transition-all duration-150 touch-manipulation select-none active:scale-[0.97]',
              selected === county
                ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700'
            )}
          >
            {county}
          </button>
        ))}
      </div>
    </div>
  );
}
