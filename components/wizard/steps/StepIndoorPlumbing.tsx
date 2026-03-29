'use client';

import { INDOOR_PLUMBING_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { IndoorPlumbing } from '@/types';

interface Props {
  selected: IndoorPlumbing | null;
  town: string | null;
  onSelect: (v: IndoorPlumbing) => void;
}

const PERMIT_REQUIRED = ['modifying_existing', 'adding_fixtures', 'emergency_repair'];

export function StepIndoorPlumbing({ selected, town, onSelect }: Props) {
  const needsPermit = selected && PERMIT_REQUIRED.includes(selected);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Interior Plumbing Impact</h2>
      <p className="text-slate-400 mb-6">
        Will any indoor water supply or sewer drain plumbing be affected, changed, or added
        as part of this scope of work?
      </p>

      <div className="grid grid-cols-1 gap-3 mb-4">
        {INDOOR_PLUMBING_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;
          const isWarning = PERMIT_REQUIRED.includes(opt.value);

          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value as IndoorPlumbing)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
                'min-h-[72px] transition-all duration-150 touch-manipulation select-none active:scale-[0.98]',
                isSelected && opt.value === 'not_affected' &&
                  'bg-green-900/30 border-green-500 text-green-300',
                isSelected && opt.value === 'modifying_existing' &&
                  'bg-amber-500/15 border-amber-500 text-amber-300',
                isSelected && opt.value === 'adding_fixtures' &&
                  'bg-amber-500/15 border-amber-500 text-amber-300',
                isSelected && opt.value === 'emergency_repair' &&
                  'bg-orange-900/40 border-orange-500 text-orange-300',
                !isSelected && [
                  'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700',
                  isWarning && 'border-slate-600',
                ]
              )}
            >
              <span className="text-2xl leading-none mt-0.5 shrink-0">{opt.icon}</span>
              <div className="flex-1">
                <div className="font-bold text-base leading-snug">{opt.label}</div>
                <div className={cn(
                  'text-sm mt-1 leading-snug',
                  isSelected ? 'opacity-80' : 'text-slate-400'
                )}>
                  {opt.description}
                </div>
              </div>
              {isSelected && <span className="text-xl shrink-0 ml-2">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Plumbing permit warning */}
      {needsPermit && (
        <div className="bg-amber-950/60 border-2 border-amber-500 rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="text-3xl shrink-0">📋</span>
            <div>
              <p className="font-black text-amber-300 text-lg mb-1">
                Plumbing Permit Required
              </p>
              <p className="text-amber-200/80 text-sm leading-relaxed">
                Any modification, addition, or repair to interior water supply or drain/waste/vent (DWV)
                plumbing in {town ?? 'this municipality'} requires a <strong className="text-amber-200">Plumbing Permit</strong> issued
                by the local building department before work begins.
              </p>
            </div>
          </div>

          <div className="bg-amber-900/40 rounded-xl p-4 space-y-3">
            <p className="text-amber-300 font-semibold text-sm uppercase tracking-wide">
              Required Steps
            </p>
            <ol className="space-y-2">
              {[
                'Apply for a Plumbing Permit at the municipal Building Department before starting any interior plumbing work',
                'Work must be performed by a licensed master plumber (or journeyman under a master)',
                'Rough-in inspection required before walls are closed — do not cover any new or modified piping',
                'Final plumbing inspection required upon completion — inspector verifies all fixtures, connections, and venting',
                selected === 'adding_fixtures'
                  ? 'New fixtures must meet NH State Plumbing Code (currently 2018 IPC as adopted by NH)'
                  : 'Replaced or modified lines must meet current code — not grandfather-in-place',
              ].filter(Boolean).map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-amber-200/80">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-amber-500/30 border border-amber-500/50 text-amber-400 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {selected === 'emergency_repair' && (
            <div className="bg-orange-900/40 border border-orange-600 rounded-xl p-3">
              <p className="text-orange-300 text-sm">
                <strong>Emergency repairs</strong> may begin immediately to stop active water damage, but a
                permit must be applied for the next business day. Document the emergency condition with photos
                and timestamps before starting work.
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 text-slate-400 text-xs border-t border-amber-800/50 pt-3">
            <span>⚖️</span>
            <span>
              RSA 329-A (Plumbers) · NH State Plumbing Code · Permit fees and inspection scheduling
              vary by municipality — contact the Building Department directly.
            </span>
          </div>
        </div>
      )}

      {selected === 'not_affected' && (
        <div className="bg-green-900/20 border border-green-700/50 rounded-xl p-4">
          <p className="text-green-300 text-sm">
            No interior plumbing permit required for this scope. Your results will reflect
            the excavation and utility permits only.
          </p>
        </div>
      )}
    </div>
  );
}
