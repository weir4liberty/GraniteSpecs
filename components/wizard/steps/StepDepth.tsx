'use client';

import { DEPTH_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { ExcavationDepth } from '@/types';

interface Props {
  selected: ExcavationDepth | null;
  onSelect: (v: ExcavationDepth) => void;
}

export function StepDepth({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Excavation Depth</h2>
      <p className="text-slate-400 mb-6">
        What is the maximum depth of the excavation? This determines OSHA shoring requirements.
      </p>
      <ButtonGrid
        options={DEPTH_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as ExcavationDepth)}
        columns={1}
      />
      <div className="mt-4 bg-slate-800 border border-slate-700 rounded-xl p-4">
        <p className="text-slate-400 text-sm">
          Depth is measured from grade to the bottom of the trench. Always measure
          to the most conservative point. OSHA shoring requirements are shown on your results page.
        </p>
      </div>
    </div>
  );
}
