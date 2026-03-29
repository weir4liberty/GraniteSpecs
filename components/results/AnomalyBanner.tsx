'use client';

import { cn } from '@/lib/cn';
import type { MunicipalAnomaly } from '@/types';

interface Props {
  anomalies: MunicipalAnomaly[];
}

const LEVEL_STYLES: Record<string, { bg: string; border: string; badge: string; icon: string }> = {
  red: {
    bg: 'bg-red-950/60',
    border: 'border-red-600',
    badge: 'bg-red-600 text-white',
    icon: '🚨',
  },
  orange: {
    bg: 'bg-orange-950/60',
    border: 'border-orange-600',
    badge: 'bg-orange-500 text-white',
    icon: '⚠️',
  },
  blue: {
    bg: 'bg-blue-950/60',
    border: 'border-blue-600',
    badge: 'bg-blue-600 text-white',
    icon: 'ℹ️',
  },
};

const LEVEL_LABELS: Record<string, string> = {
  red: 'CRITICAL',
  orange: 'WARNING',
  blue: 'INFO',
};

export function AnomalyBanner({ anomalies }: Props) {
  if (!anomalies || anomalies.length === 0) return null;

  // Sort red first, then orange, then blue
  const sorted = [...anomalies].sort((a, b) => {
    const order = { red: 0, orange: 1, blue: 2 };
    return (order[a.alert_level] ?? 3) - (order[b.alert_level] ?? 3);
  });

  return (
    <div className="space-y-3">
      {sorted.map((anomaly) => {
        const style = LEVEL_STYLES[anomaly.alert_level] ?? LEVEL_STYLES.blue;
        return (
          <div
            key={anomaly.id}
            className={cn(
              'rounded-2xl border-2 p-4',
              style.bg,
              style.border
            )}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0">{style.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', style.badge)}>
                    {LEVEL_LABELS[anomaly.alert_level]}
                  </span>
                  <span className="text-xs text-slate-400">{anomaly.anomaly_type}</span>
                </div>
                <h4 className="font-bold text-base mb-1">{anomaly.title}</h4>
                <p className="text-sm text-slate-300 leading-relaxed">{anomaly.description}</p>
                {(anomaly.potential_extra_cost || anomaly.potential_savings) && (
                  <div className="mt-2 text-sm font-semibold">
                    {anomaly.potential_extra_cost && (
                      <span className="text-red-400">
                        Potential extra cost: ${anomaly.potential_extra_cost.toLocaleString()}
                      </span>
                    )}
                    {anomaly.potential_savings && (
                      <span className="text-green-400">
                        Potential savings: ${anomaly.potential_savings.toLocaleString()}
                      </span>
                    )}
                  </div>
                )}
                {anomaly.contact_name && (
                  <p className="mt-2 text-xs text-slate-400">
                    Contact: {anomaly.contact_name}
                    {anomaly.contact_phone && ` · ${anomaly.contact_phone}`}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
