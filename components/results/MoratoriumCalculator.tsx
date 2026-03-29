'use client';

import { useState } from 'react';

interface Props {
  feePerSqft: number;
  expiryDate: string | null;
  townName: string;
}

export function MoratoriumCalculator({ feePerSqft, expiryDate, townName }: Props) {
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const penalty = length && width
    ? (parseFloat(length) * parseFloat(width) * feePerSqft).toFixed(2)
    : null;

  return (
    <div className="bg-red-950 border-2 border-red-600 rounded-2xl p-5 space-y-4">
      {/* Big warning */}
      <div className="flex items-start gap-3">
        <span className="text-4xl shrink-0">🚨</span>
        <div>
          <h3 className="font-black text-xl text-red-300 uppercase tracking-wide">
            Active Pavement Moratorium
          </h3>
          <p className="text-red-200 text-sm mt-1 leading-relaxed">
            {townName} has an active pavement moratorium. Cutting into pavement within the
            moratorium zone triggers a per-square-foot penalty fee in addition to all other
            permit costs.
            {expiryDate && (
              <> Moratorium expires: <strong>{new Date(expiryDate).toLocaleDateString()}</strong>.</>
            )}
          </p>
        </div>
      </div>

      {/* Calculator */}
      <div className="bg-red-900/60 rounded-xl p-4">
        <h4 className="font-bold text-red-200 mb-3 text-sm uppercase tracking-wide">
          Penalty Calculator
        </h4>
        <p className="text-red-300 text-xs mb-3">
          Fee rate: <strong className="text-white">${feePerSqft.toFixed(2)} per sq ft</strong> of pavement cut
        </p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-red-300 text-xs font-semibold mb-1">
              Cut Length (ft)
            </label>
            <input
              type="number"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              placeholder="e.g. 20"
              className="w-full bg-red-950 border border-red-700 rounded-lg px-3 py-2.5 text-white placeholder-red-700 text-base focus:outline-none focus:border-red-400"
            />
          </div>
          <div>
            <label className="block text-red-300 text-xs font-semibold mb-1">
              Cut Width (ft)
            </label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="e.g. 4"
              className="w-full bg-red-950 border border-red-700 rounded-lg px-3 py-2.5 text-white placeholder-red-700 text-base focus:outline-none focus:border-red-400"
            />
          </div>
        </div>

        {penalty !== null ? (
          <div className="bg-red-600 rounded-xl p-4 text-center">
            <p className="text-red-100 text-sm font-semibold">Estimated Penalty Fee</p>
            <p className="text-4xl font-black text-white mt-1">${Number(penalty).toLocaleString()}</p>
            <p className="text-red-200 text-xs mt-1">
              {length} ft × {width} ft = {(parseFloat(length) * parseFloat(width)).toFixed(1)} sq ft × ${feePerSqft}/sq ft
            </p>
          </div>
        ) : (
          <div className="bg-red-900/50 rounded-xl p-4 text-center text-red-400 text-sm">
            Enter cut dimensions above to calculate penalty
          </div>
        )}
      </div>

      <p className="text-red-400 text-xs">
        This penalty is in addition to standard permit fees. Contact DPW for exact moratorium
        zone boundaries and any available exemptions for emergency work.
      </p>
    </div>
  );
}
