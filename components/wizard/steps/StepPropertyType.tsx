'use client';

import type { PropertyType } from '@/types';

interface Props {
  selected: PropertyType | null;
  onSelect: (v: PropertyType) => void;
}

const OPTIONS: { value: PropertyType; label: string; description: string }[] = [
  {
    value: 'residential',
    label: 'Residential',
    description: 'Single-family, multi-family, or condo property',
  },
  {
    value: 'commercial',
    label: 'Commercial',
    description: 'Business, industrial, or mixed-use property',
  },
];

export function StepPropertyType({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Property Type</h2>
      <p className="text-slate-400 mb-6">Is this a residential or commercial property?</p>
      <div className="grid grid-cols-2 gap-4">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={`flex flex-col items-start gap-2 px-5 py-5 rounded-2xl border-2 font-semibold text-left transition-all ${
              selected === opt.value
                ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
            }`}
          >
            <span className="text-lg">{opt.label}</span>
            <span className="text-xs font-normal text-slate-400">{opt.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
