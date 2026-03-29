'use client';

import { REPAIR_METHOD_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { RepairMethod } from '@/types';

interface Props {
  selected: RepairMethod | null;
  onSelect: (v: RepairMethod) => void;
}

export function StepRepairMethod({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Repair Method</h2>
      <p className="text-slate-400 mb-6">
        Which sewer repair method will you be using?
      </p>
      <ButtonGrid
        options={REPAIR_METHOD_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as RepairMethod)}
        columns={2}
      />
      <div className="mt-4 bg-blue-900/30 border border-blue-700/50 rounded-xl p-4">
        <p className="text-blue-300 text-sm">
          Some municipalities restrict or require pre-approval for certain methods.
          Your results will show the exact status for your selected town.
        </p>
      </div>
    </div>
  );
}
