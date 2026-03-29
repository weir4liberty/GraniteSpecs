'use client';

import { useState } from 'react';

interface Props {
  selected: string | null; // JSON string of {[type]: count}
  onSelect: (v: string) => void;
}

const FIXTURE_TYPES = [
  { key: 'toilet',        label: 'Toilet / Water Closet',  icon: '🚽' },
  { key: 'sink',          label: 'Sink / Lavatory',         icon: '🪣' },
  { key: 'tub_shower',    label: 'Tub / Shower',            icon: '🚿' },
  { key: 'floor_drain',   label: 'Floor Drain',             icon: '🔵' },
  { key: 'water_heater',  label: 'Water Heater',            icon: '🔥' },
  { key: 'dishwasher',    label: 'Dishwasher',              icon: '🍽️' },
  { key: 'laundry',       label: 'Washer / Laundry Hookup', icon: '🧺' },
  { key: 'hose_bib',      label: 'Hose Bib / Sillcock',    icon: '🚰' },
  { key: 'utility_sink',  label: 'Utility / Mop Sink',      icon: '🪣' },
  { key: 'urinal',        label: 'Urinal',                  icon: '🚾' },
];

function parseFixtures(json: string | null): Record<string, number> {
  if (!json) return {};
  try { return JSON.parse(json); } catch { return {}; }
}

export function StepFixtures({ selected, onSelect }: Props) {
  const [counts, setCounts] = useState<Record<string, number>>(parseFixtures(selected));

  const total = Object.values(counts).reduce((s, n) => s + n, 0);

  function update(key: string, delta: number) {
    setCounts((prev) => {
      const next = { ...prev, [key]: Math.max(0, (prev[key] ?? 0) + delta) };
      if (next[key] === 0) delete next[key];
      return next;
    });
  }

  function handleContinue() {
    onSelect(JSON.stringify(counts));
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Plumbing Fixtures</h2>
      <p className="text-slate-400 mb-1">
        How many of each fixture type are being added, modified, or repaired?
      </p>
      <p className="text-slate-500 text-xs mb-5">
        Used to estimate your plumbing permit fee. Only count fixtures that are part of this scope.
      </p>

      <div className="space-y-2 mb-6">
        {FIXTURE_TYPES.map(({ key, label, icon }) => {
          const count = counts[key] ?? 0;
          return (
            <div
              key={key}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
                count > 0 ? 'bg-amber-500/10 border-amber-500/60' : 'bg-slate-800 border-slate-700'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <span className={`text-sm font-medium ${count > 0 ? 'text-slate-100' : 'text-slate-300'}`}>{label}</span>
              </span>
              <span className="flex items-center gap-3">
                <button
                  onClick={() => update(key, -1)}
                  disabled={count === 0}
                  className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-slate-200 flex items-center justify-center transition-colors"
                >
                  −
                </button>
                <span className={`w-6 text-center font-bold text-base ${count > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                  {count}
                </span>
                <button
                  onClick={() => update(key, 1)}
                  className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-slate-200 flex items-center justify-center transition-colors"
                >
                  +
                </button>
              </span>
            </div>
          );
        })}
      </div>

      {total > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 mb-4 flex items-center justify-between">
          <span className="text-slate-400 text-sm">{total} fixture{total !== 1 ? 's' : ''} selected</span>
          <span className="text-amber-400 font-bold text-sm">
            Est. permit: ${150 + total * 20}–${250 + total * 30}
          </span>
        </div>
      )}

      <div className="bg-amber-950/50 border border-amber-700/40 rounded-xl px-4 py-3 mb-5 flex items-start gap-2">
        <span className="text-amber-400 mt-0.5">⚖️</span>
        <p className="text-amber-200/80 text-xs leading-relaxed">
          All indoor plumbing changes must be performed by a <strong className="text-amber-200">licensed Master Plumber</strong> (or a journeyman under one). Unpermitted or unlicensed plumbing work is a violation of RSA 329-A and may void homeowner insurance coverage.
        </p>
      </div>

      <button
        onClick={handleContinue}
        disabled={total === 0}
        className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 font-bold py-4 rounded-2xl transition-colors"
      >
        {total === 0 ? 'Select at least one fixture' : `Continue with ${total} fixture${total !== 1 ? 's' : ''}`}
      </button>
    </div>
  );
}
