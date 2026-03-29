'use client';

interface Props {
  selected: boolean | null;
  onSelect: (v: boolean) => void;
}

const OPTIONS = [
  {
    value: true,
    label: 'Yes — outdoor digging required',
    description: 'Open cut, pipe burst, or any work that breaks ground outside',
    icon: '⛏️',
  },
  {
    value: false,
    label: 'No — trenchless / no outdoor excavation',
    description: 'CIPP liner, inside repairs only, or work that doesn\'t require breaking ground',
    icon: '🔧',
  },
];

export function StepExcavationRequired({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Outdoor Excavation Required?</h2>
      <p className="text-slate-400 mb-6">
        Does this scope of work require digging outside?
      </p>
      <div className="space-y-3">
        {OPTIONS.map((opt) => (
          <button
            key={String(opt.value)}
            onClick={() => onSelect(opt.value)}
            className={`w-full text-left rounded-2xl border-2 px-5 py-4 transition-all ${
              selected === opt.value
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-slate-700 bg-slate-800/60 hover:border-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{opt.icon}</span>
              <div>
                <p className="font-semibold text-slate-100">{opt.label}</p>
                <p className="text-slate-400 text-sm mt-0.5">{opt.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
