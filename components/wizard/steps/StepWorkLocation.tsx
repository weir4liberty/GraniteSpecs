'use client';

import { WORK_LOCATION_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { WorkLocation } from '@/types';

interface Props {
  selected: WorkLocation | null;
  onSelect: (v: WorkLocation) => void;
}

export function StepWorkLocation({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Work Location</h2>
      <p className="text-slate-400 mb-6">Where is the excavation taking place?</p>
      <ButtonGrid
        options={WORK_LOCATION_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as WorkLocation)}
        columns={1}
      />
    </div>
  );
}
