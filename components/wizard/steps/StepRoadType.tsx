'use client';

import { ROAD_TYPE_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { RoadType } from '@/types';

interface Props {
  selected: RoadType | null;
  onSelect: (v: RoadType) => void;
}

export function StepRoadType({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Road Type</h2>
      <p className="text-slate-400 mb-6">
        What type of road are you cutting into? This determines jurisdiction and permit requirements.
      </p>
      <ButtonGrid
        options={ROAD_TYPE_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as RoadType)}
        columns={1}
      />
      <div className="mt-4 bg-orange-900/30 border border-orange-700/50 rounded-xl p-4">
        <p className="text-orange-300 text-sm">
          State Highways require an NHDOT Utility Permit in addition to any local permits.
          Processing typically takes 10–20 business days.
        </p>
      </div>
    </div>
  );
}
