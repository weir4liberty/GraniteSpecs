'use client';

import { ASPHALT_CUT_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { AsphaltCut } from '@/types';

interface Props {
  selected: AsphaltCut | null;
  onSelect: (v: AsphaltCut) => void;
}

export function StepAsphaltCut({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Asphalt Opening in Public ROW</h2>
      <p className="text-slate-400 mb-6">
        Will this work require cutting into asphalt within the public right-of-way?
        If yes, what is the approximate size of the street opening?
      </p>

      <div className="grid grid-cols-1 gap-3">
        {ASPHALT_CUT_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;

          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value as AsphaltCut)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
                'min-h-[72px] transition-all duration-150 touch-manipulation select-none active:scale-[0.98]',
                isSelected && opt.value === 'none' &&
                  'bg-green-900/30 border-green-500 text-green-300',
                isSelected && opt.value !== 'none' &&
                  'bg-amber-500/15 border-amber-500 text-amber-300',
                !isSelected &&
                  'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700',
              )}
            >
              <span className="text-2xl leading-none mt-0.5 shrink-0">{opt.icon}</span>
              <div className="flex-1">
                <div className="font-bold text-base leading-snug">{opt.label}</div>
                <div className={cn(
                  'text-sm mt-1 leading-snug',
                  isSelected ? 'opacity-80' : 'text-slate-400'
                )}>
                  {opt.description}
                </div>
              </div>
              {isSelected && <span className="text-xl shrink-0 ml-2">✓</span>}
            </button>
          );
        })}
      </div>

      {selected && selected !== 'none' && (
        <div className="mt-4 bg-amber-950/50 border border-amber-700/50 rounded-xl p-4">
          <p className="text-amber-300 text-sm">
            <strong>Note:</strong> Asphalt restoration costs and requirements will be estimated on your
            results page based on this opening size and your municipality's specs.
          </p>
        </div>
      )}
    </div>
  );
}
