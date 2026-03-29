'use client';

import { ASPHALT_REPAIR_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { AsphaltRepair } from '@/types';

interface Props {
  selected: AsphaltRepair | null;
  onSelect: (v: AsphaltRepair) => void;
}

export function StepAsphaltRepair({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Asphalt & Concrete Repair</h2>
      <p className="text-slate-400 mb-6">
        Will your company be performing all necessary asphalt and concrete pavement restoration
        as part of this scope of work?
      </p>

      <div className="grid grid-cols-1 gap-3">
        {ASPHALT_REPAIR_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value as AsphaltRepair)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
                'min-h-[72px] transition-all duration-150 touch-manipulation select-none active:scale-[0.98]',
                isSelected && opt.value === 'self_perform' && 'bg-green-900/30 border-green-500 text-green-300',
                isSelected && opt.value === 'subcontract' && 'bg-blue-900/30 border-blue-500 text-blue-300',
                !isSelected && 'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700',
              )}
            >
              <span className="text-2xl leading-none mt-0.5 shrink-0">{opt.icon}</span>
              <div className="flex-1">
                <div className="font-bold text-base leading-snug">{opt.label}</div>
                <div className={cn('text-sm mt-1 leading-snug', isSelected ? 'opacity-80' : 'text-slate-400')}>
                  {opt.description}
                </div>
              </div>
              {isSelected && <span className="text-xl shrink-0 ml-2">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
