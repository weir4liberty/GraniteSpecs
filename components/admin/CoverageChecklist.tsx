'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Town {
  id: string;
  town_name: string;
  county: string;
}

interface CoverageRow {
  id?: string;
  town_id: string;
  specs_uploaded: boolean;
  contacts_uploaded: boolean;
  permit_fees_uploaded: boolean;
  trenchless_verified: boolean;
  last_updated: string | null;
}

// Approximate NH town populations for sort priority
const NH_POPULATION: Record<string, number> = {
  Manchester: 115644, Nashua: 91322, Concord: 44267, Derry: 34317,
  Dover: 32741, Rochester: 31740, Salem: 30117, Merrimack: 27494,
  Hudson: 25394, Londonderry: 25101, Keene: 23409, Bedford: 23048,
  Portsmouth: 21956, Goffstown: 18230, Laconia: 16993, Hampton: 15430,
  Milford: 15974, Durham: 15490, Exeter: 15208, Windham: 14709,
  Hooksett: 14621, Pelham: 13928, Amherst: 11767, Somersworth: 12040,
  Claremont: 13355, Berlin: 10051, Weare: 9026, Gilford: 7469,
  Conway: 10115, Seabrook: 8920, Barrington: 8983, Bow: 8784,
  Epping: 7124, Pembroke: 7116, Raymond: 10309, Plaistow: 7794,
  Litchfield: 8271, Belmont: 7356, Franklin: 8748, Newmarket: 9145,
  Hampstead: 9005, Stratham: 9228, Northfield: 4723, Hollis: 7684,
  Swanzey: 7230, Jaffrey: 5457, Hooksett: 14621, Hanover: 11870,
  Plymouth: 7609, Meredith: 6492, Wolfeboro: 6826, Ossipee: 4392,
  Kingston: 6025, Sandown: 6571, Atkinson: 7040, Danville: 4768,
  Candia: 3909, Auburn: 5476, Northwood: 4462, Loudon: 5256,
};

const CHECKS: { key: keyof CoverageRow; label: string; color: string }[] = [
  { key: 'specs_uploaded',       label: 'Specs',            color: 'blue'   },
  { key: 'contacts_uploaded',    label: 'Contacts',         color: 'green'  },
  { key: 'permit_fees_uploaded', label: 'Permit Fees',      color: 'amber'  },
  { key: 'trenchless_verified',  label: 'Trenchless Liner', color: 'purple' },
];

const COLOR_CLASSES: Record<string, { checked: string; unchecked: string }> = {
  blue:   { checked: 'bg-blue-600 border-blue-500',     unchecked: 'bg-slate-800 border-slate-600 hover:border-blue-500'   },
  green:  { checked: 'bg-green-600 border-green-500',   unchecked: 'bg-slate-800 border-slate-600 hover:border-green-500'  },
  amber:  { checked: 'bg-amber-500 border-amber-400',   unchecked: 'bg-slate-800 border-slate-600 hover:border-amber-500'  },
  purple: { checked: 'bg-purple-600 border-purple-500', unchecked: 'bg-slate-800 border-slate-600 hover:border-purple-500' },
};

function isComplete(row: CoverageRow) {
  return row.specs_uploaded && row.contacts_uploaded && row.permit_fees_uploaded && row.trenchless_verified;
}

export default function CoverageChecklist() {
  const [towns, setTowns] = useState<Town[]>([]);
  const [coverage, setCoverage] = useState<Record<string, CoverageRow>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [{ data: townRows }, { data: covRows }] = await Promise.all([
      supabase.from('towns').select('id, town_name, county').order('town_name'),
      supabase.from('town_coverage').select('*'),
    ]);
    setTowns(townRows ?? []);
    const map: Record<string, CoverageRow> = {};
    for (const t of townRows ?? []) {
      map[t.id] = {
        town_id: t.id,
        specs_uploaded: false,
        contacts_uploaded: false,
        permit_fees_uploaded: false,
        trenchless_verified: false,
        last_updated: null,
      };
    }
    for (const row of covRows ?? []) {
      map[row.town_id] = row as CoverageRow;
    }
    setCoverage(map);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggle(townId: string, field: keyof CoverageRow) {
    const current = coverage[townId];
    if (!current) return;
    const updated: CoverageRow = {
      ...current,
      [field]: !current[field as keyof CoverageRow],
      last_updated: new Date().toISOString(),
    };
    setCoverage(prev => ({ ...prev, [townId]: updated }));
    setSaving(townId);
    const supabase = createClient();
    await supabase.from('town_coverage').upsert({
      town_id: townId,
      specs_uploaded: updated.specs_uploaded,
      contacts_uploaded: updated.contacts_uploaded,
      permit_fees_uploaded: updated.permit_fees_uploaded,
      trenchless_verified: updated.trenchless_verified,
      last_updated: updated.last_updated,
    }, { onConflict: 'town_id' });
    setSaving(null);
  }

  const sorted = [...towns].sort((a, b) => {
    const aCov = coverage[a.id];
    const bCov = coverage[b.id];
    const aDone = aCov ? isComplete(aCov) : false;
    const bDone = bCov ? isComplete(bCov) : false;
    if (aDone !== bDone) return aDone ? 1 : -1;
    const aPop = NH_POPULATION[a.town_name] ?? 0;
    const bPop = NH_POPULATION[b.town_name] ?? 0;
    return bPop - aPop;
  });

  const total = towns.length;
  const done = Object.values(coverage).filter(isComplete).length;

  if (loading) {
    return <div className="text-slate-400 text-sm p-6">Loading towns...</div>;
  }

  return (
    <div>
      {/* Progress summary */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-amber-500 h-3 rounded-full transition-all"
            style={{ width: total > 0 ? `${(done / total) * 100}%` : '0%' }}
          />
        </div>
        <span className="text-slate-300 text-sm font-semibold whitespace-nowrap">
          {done} / {total} complete
        </span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-5">
        {CHECKS.map(c => (
          <div key={c.key} className="flex items-center gap-1.5 text-xs text-slate-400">
            <div className={`w-3 h-3 rounded-sm ${COLOR_CLASSES[c.color].checked}`} />
            {c.label}
          </div>
        ))}
      </div>

      {/* Town list */}
      <div className="space-y-2">
        {sorted.map((town) => {
          const cov = coverage[town.id];
          if (!cov) return null;
          const done = isComplete(cov);
          const checkedCount = CHECKS.filter(c => cov[c.key as keyof CoverageRow]).length;

          return (
            <div
              key={town.id}
              className={`rounded-xl border px-4 py-3 flex items-center gap-4 transition-all ${
                done
                  ? 'bg-slate-900/40 border-slate-800 opacity-60'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              {/* Town name */}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${done ? 'text-slate-500' : 'text-slate-100'}`}>
                  {town.town_name}
                  {done && <span className="ml-2 text-green-500 text-xs">✓ Complete</span>}
                </p>
                <p className="text-slate-500 text-xs">{town.county} County</p>
              </div>

              {/* Progress mini-bar */}
              <div className="hidden sm:flex gap-1 items-center">
                {CHECKS.map(c => (
                  <div
                    key={c.key}
                    className={`w-2 h-2 rounded-full ${cov[c.key as keyof CoverageRow] ? COLOR_CLASSES[c.color].checked : 'bg-slate-700'}`}
                  />
                ))}
                <span className="text-slate-500 text-xs ml-1">{checkedCount}/4</span>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-2 shrink-0">
                {CHECKS.map(c => {
                  const checked = !!cov[c.key as keyof CoverageRow];
                  return (
                    <button
                      key={c.key}
                      onClick={() => toggle(town.id, c.key as keyof CoverageRow)}
                      disabled={saving === town.id}
                      title={c.label}
                      className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        checked ? COLOR_CLASSES[c.color].checked + ' text-white' : COLOR_CLASSES[c.color].unchecked + ' text-slate-600'
                      }`}
                    >
                      {checked ? '✓' : ''}
                    </button>
                  );
                })}
              </div>

              {/* Last updated */}
              <div className="text-right shrink-0 hidden md:block" style={{ minWidth: '90px' }}>
                {cov.last_updated ? (
                  <>
                    <p className="text-slate-500 text-xs">Updated</p>
                    <p className="text-slate-400 text-xs font-medium">
                      {new Date(cov.last_updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-600 text-xs">Not started</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
