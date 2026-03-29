'use client';

import { DIGSAFE_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { DigSafeStatus } from '@/types';

interface Props {
  selected: DigSafeStatus | null;
  onSelect: (v: DigSafeStatus) => void;
}

export function StepDigSafe({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Dig Safe / 811 Status</h2>
      <p className="text-slate-400 mb-2">
        Has the dig area been properly submitted to Dig Safe (811) and public utility locates completed?
      </p>
      <p className="text-amber-400 text-sm font-semibold mb-6">
        NH Law requires calling 811 at least 72 hours before excavation — not counting weekends or holidays.
      </p>

      <div className="grid grid-cols-1 gap-3">
        {DIGSAFE_OPTIONS.map((opt) => {
          const isSelected = selected === opt.value;
          const isWarning = opt.value === 'not_called';
          const isEmergency = opt.value === 'emergency';
          const isNoDigging = opt.value === 'no_digging';

          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value as DigSafeStatus)}
              className={cn(
                'flex items-start gap-4 p-4 rounded-2xl border-2 text-left',
                'min-h-[72px] transition-all duration-150 touch-manipulation select-none active:scale-[0.98]',
                isSelected && isNoDigging &&
                  'bg-slate-700/60 border-slate-400 text-slate-200',
                isSelected && opt.value === 'called_and_clear' &&
                  'bg-green-900/30 border-green-500 text-green-300',
                isSelected && opt.value === 'called_waiting' &&
                  'bg-amber-500/15 border-amber-500 text-amber-300',
                isSelected && isWarning &&
                  'bg-red-900/40 border-red-500 text-red-300',
                isSelected && isEmergency &&
                  'bg-orange-900/40 border-orange-500 text-orange-300',
                !isSelected && 'bg-slate-800 border-slate-700 text-slate-100 hover:border-slate-600 hover:bg-slate-700'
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


      {selected === 'called_waiting' && (
        <div className="mt-4 bg-amber-900/30 border border-amber-600 rounded-xl p-4">
          <p className="text-amber-300 text-sm">
            <strong>Do not dig until all locates are marked.</strong> If 72 hours have passed (excluding weekends
            and holidays) and locates are still missing, contact the utility directly and document the attempt.
            You may proceed in unlocated areas with extreme caution — hand dig only.
          </p>
        </div>
      )}

      {selected === 'emergency' && (
        <div className="mt-4 bg-orange-900/30 border border-orange-600 rounded-xl p-4">
          <p className="text-orange-300 text-sm leading-relaxed">
            <strong>Emergency excavation:</strong> Call 811 immediately and request emergency response —
            locators are dispatched within 2 hours. Also notify the municipality and document the emergency
            condition (photos, timestamps). Contact utility companies directly if known conflicts exist.
            RSA 374:51-a provides emergency excavation provisions.
          </p>
        </div>
      )}

      {selected === 'called_and_clear' && (
        <div className="mt-4 bg-green-900/30 border border-green-600 rounded-xl p-4">
          <p className="text-green-300 text-sm">
            Keep your Dig Safe ticket number on-site. Verify the ticket has not expired (30-day validity).
            Private utilities (oil, gas, electric services) are not always located by 811 — contact them directly.
          </p>
        </div>
      )}
    </div>
  );
}
