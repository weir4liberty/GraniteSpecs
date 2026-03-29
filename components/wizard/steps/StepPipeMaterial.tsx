'use client';

import { PIPE_MATERIAL_OPTIONS_WATER, PIPE_MATERIAL_OPTIONS_SEWER } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { PipeMaterial, UtilityType } from '@/types';

interface Props {
  selected: PipeMaterial | null;
  utilityType: UtilityType | null;
  onSelect: (v: PipeMaterial) => void;
}

const MATERIAL_WARNINGS: Partial<Record<PipeMaterial, string>> = {
  orangeburg: 'Orangeburg/Bermaco pipe is highly failure-prone and not compatible with pipe bursting. Open cut or CIPP lining is typically required.',
  asbestos_cement: 'Asbestos Cement (AC/Transite) pipe requires special handling, PPE, and licensed disposal. Notify DPW and verify local abatement requirements before work begins.',
  lead: 'Lead service lines may be subject to mandatory replacement programs under EPA Lead and Copper Rule revisions. Verify with the local water utility before proceeding.',
};

export function StepPipeMaterial({ selected, utilityType, onSelect }: Props) {
  const options = utilityType === 'water' ? PIPE_MATERIAL_OPTIONS_WATER : PIPE_MATERIAL_OPTIONS_SEWER;
  const warning = selected ? MATERIAL_WARNINGS[selected] : null;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Existing Pipe Material</h2>
      <p className="text-slate-400 mb-6">
        What material is the existing {utilityType === 'water' ? 'water service line' : 'sewer line'} made of?
      </p>

      <div className="grid grid-cols-1 gap-3 mb-4">
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          const isDanger = opt.value === 'orangeburg' || opt.value === 'asbestos_cement' || opt.value === 'lead';

          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value as PipeMaterial)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
                'min-h-[72px] transition-all duration-150 touch-manipulation select-none active:scale-[0.98]',
                isSelected && opt.value === 'unknown' && 'bg-slate-700/50 border-slate-500 text-slate-200',
                isSelected && isDanger && 'bg-red-900/30 border-red-500 text-red-300',
                isSelected && !isDanger && opt.value !== 'unknown' && 'bg-amber-500/15 border-amber-500 text-amber-300',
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

      {warning && (
        <div className="bg-red-950/60 border-2 border-red-500 rounded-2xl p-4">
          <p className="text-red-300 text-sm leading-relaxed">
            <strong className="text-red-200">Important:</strong> {warning}
          </p>
        </div>
      )}
    </div>
  );
}
