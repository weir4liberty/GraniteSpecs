'use client';

import { UTILITY_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { UtilityType } from '@/types';

interface Props {
  selected: UtilityType | null;
  onSelect: (v: UtilityType) => void;
}

export function StepUtilityType({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Utility Type</h2>
      <p className="text-slate-400 mb-6">What type of utility are you working on?</p>
      <ButtonGrid
        options={UTILITY_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as UtilityType)}
        columns={2}
      />
    </div>
  );
}
