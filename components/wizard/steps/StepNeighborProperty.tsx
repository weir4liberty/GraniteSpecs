'use client';

import { NEIGHBOR_PROPERTY_OPTIONS } from '@/lib/constants';
import { ButtonGrid } from '@/components/wizard/ButtonGrid';
import type { NeighborProperty } from '@/types';

interface Props {
  selected: NeighborProperty | null;
  onSelect: (v: NeighborProperty) => void;
}

export function StepNeighborProperty({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Neighboring Property Access</h2>
      <p className="text-slate-400 mb-6">
        Will any excavation or equipment staging potentially extend onto a neighboring property?
      </p>
      <ButtonGrid
        options={NEIGHBOR_PROPERTY_OPTIONS}
        selected={selected}
        onSelect={(v) => onSelect(v as NeighborProperty)}
        columns={1}
      />

      {selected === 'yes_no_easement' && (
        <div className="mt-4 bg-red-900/40 border border-red-700 rounded-xl p-4 space-y-2">
          <p className="text-red-300 font-semibold text-sm">Action Required Before Breaking Ground</p>
          <ul className="text-red-200 text-sm space-y-1.5">
            <li>• Obtain written permission from the neighboring property owner</li>
            <li>• Consider having a temporary construction easement agreement prepared</li>
            <li>• Document the agreement — a handshake is not sufficient legal protection</li>
            <li>• Contact your attorney or the municipality if crossing involves a public boundary</li>
          </ul>
        </div>
      )}

      {selected === 'yes_easement' && (
        <div className="mt-4 bg-blue-900/30 border border-blue-700/50 rounded-xl p-4">
          <p className="text-blue-300 text-sm">
            Confirm the recorded easement covers your specific utility type and the proposed work area.
            Have a copy on-site during excavation. Verify easement dimensions include equipment staging if needed.
          </p>
        </div>
      )}

      {selected === 'unknown' && (
        <div className="mt-4 bg-orange-900/30 border border-orange-700/50 rounded-xl p-4">
          <p className="text-orange-300 text-sm">
            Verify property lines with a licensed surveyor or pull the recorded plat before mobilizing.
            Check with the municipality for any utility easements recorded on the parcel.
          </p>
        </div>
      )}
    </div>
  );
}
