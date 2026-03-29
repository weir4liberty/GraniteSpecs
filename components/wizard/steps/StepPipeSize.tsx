'use client';

import { PIPE_SIZE_OPTIONS, WATER_PIPE_SIZE_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { PipeSize, UtilityType } from '@/types';

interface Props {
  selected: PipeSize | null;
  utilityType: UtilityType | null;
  onSelect: (v: PipeSize) => void;
}

export function StepPipeSize({ selected, utilityType, onSelect }: Props) {
  const isWater = utilityType === 'water';
  const options = isWater ? WATER_PIPE_SIZE_OPTIONS : PIPE_SIZE_OPTIONS;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Select Pipe Size</h2>
      <p className="text-slate-400 mb-6">
        What is the nominal diameter of the {isWater ? 'water service line' : 'pipe'} being installed or repaired?
      </p>
      <ButtonGrid
        options={options}
        selected={selected}
        onSelect={(v) => onSelect(v as PipeSize)}
        columns={2}
      />
    </div>
  );
}
