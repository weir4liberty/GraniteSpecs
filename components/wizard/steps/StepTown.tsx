'use client';

import { NH_COUNTIES_AND_TOWNS, SEEDED_TOWNS } from '@/lib/constants';
import { cn } from '@/lib/cn';

interface Props {
  county: string;
  selected: string | null;
  onSelect: (town: string, townId: string) => void;
}

export function StepTown({ county, selected, onSelect }: Props) {
  const towns = NH_COUNTIES_AND_TOWNS[county] ?? [];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select City / Town</h2>
      <p className="text-slate-400 mb-6">
        {county} County — choose your job location
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {towns.map((town) => {
          const hasData = SEEDED_TOWNS.includes(town);
          const isSelected = selected === town;
          return (
            <button
              key={town}
              onClick={() => onSelect(town, town)}
              className={cn(
                'relative h-16 px-3 rounded-2xl border-2 font-bold text-sm leading-tight transition-all duration-150 touch-manipulation select-none active:scale-[0.97]',
                isSelected
                  ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700'
              )}
            >
              {town}
              {hasData && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-green-400" title="Full data available" />
              )}
            </button>
          );
        })}
      </div>
      <p className="text-slate-500 text-xs mt-4">
        <span className="inline-block w-2 h-2 rounded-full bg-green-400 mr-1.5" />
        Green dot = full spec data available. Other towns show general NH requirements.
      </p>
    </div>
  );
}
