'use client';

interface ProgressBarProps {
  current: number; // 1-based display position
  total: number;
  stepLabel: string;
}

export function ProgressBar({ current, total, stepLabel }: ProgressBarProps) {
  const pct = Math.round((current / total) * 100);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-amber-400">
          Step {current} of {total}
        </span>
        <span className="text-sm text-slate-400">{stepLabel}</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
