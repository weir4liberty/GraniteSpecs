'use client';

import { WORK_TYPE_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { WorkType } from '@/types';

interface Props {
  selected: WorkType | null;
  onSelect: (v: WorkType) => void;
}

export function StepWorkType({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Work Type</h2>
      <p className="text-slate-400 mb-6">What type of work are you performing?</p>
      <ButtonGrid
        options={WORK_TYPE_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as WorkType)}
        columns={2}
      />
      <div className="mt-4 bg-red-900/30 border border-red-700/50 rounded-xl p-4">
        <p className="text-red-300 text-sm">
          Emergency repairs may have expedited permit processes — contact DPW directly
          for after-hours emergency authorization numbers.
        </p>
      </div>
    </div>
  );
}
