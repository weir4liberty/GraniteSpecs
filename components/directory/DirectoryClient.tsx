'use client';

import { useState } from 'react';
import { NH_COUNTIES_AND_TOWNS } from '@/lib/constants';

type Anomaly = {
  title: string;
  description: string;
  contact_name: string | null;
  contact_phone: string | null;
  applies_to_water: boolean;
  applies_to_sewer: boolean;
  alert_level: 'red' | 'orange' | 'blue';
};

type TownContact = {
  id: string;
  department: string;
  name: string | null;
  title: string | null;
  phone: string | null;
  cell_phone: string | null;
  email: string | null;
  sort_order: number;
};

type DirectoryTown = {
  id: string;
  town_name: string;
  county: string;
  dpw_name: string | null;
  dpw_title: string | null;
  dpw_phone: string | null;
  dpw_direct_phone: string | null;
  dpw_cell_phone: string | null;
  dpw_email: string | null;
  dpw_website: string | null;
  inspector_name: string | null;
  inspector_title: string | null;
  inspector_phone: string | null;
  inspector_cell_phone: string | null;
  inspector_email: string | null;
  contacts: TownContact[];
  has_municipal_water: boolean;
  water_district_name: string | null;
  has_municipal_sewer: boolean;
  sewer_district_name: string | null;
  nhdot_districts: {
    district_number: number;
    hq_city: string;
    phone: string | null;
    email: string | null;
  } | null;
  municipal_anomalies: Anomaly[];
};

const COUNTIES = Object.keys(NH_COUNTIES_AND_TOWNS).sort();

const alertColors: Record<string, string> = {
  red: 'bg-red-500/10 border border-red-500/40 text-red-300',
  orange: 'bg-orange-500/10 border border-orange-500/40 text-orange-300',
  blue: 'bg-blue-500/10 border border-blue-500/40 text-blue-300',
};

function ContactRow({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 py-2 border-b border-slate-700/50 last:border-0">
      <span className="text-slate-500 text-xs uppercase tracking-wide w-28 shrink-0">{label}</span>
      {href ? (
        <a href={href} className="text-amber-400 hover:text-amber-300 text-sm transition-colors break-all">
          {value}
        </a>
      ) : (
        <span className="text-slate-200 text-sm">{value}</span>
      )}
    </div>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden">
      <div className="px-4 py-2.5 bg-slate-700/50 border-b border-slate-700">
        <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2">
          <span>{icon}</span>
          {title}
        </h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

// A named individual contact block (name + optional title + optional phone + optional email)
function PersonBlock({ name, title, phone, cell, email }: { name?: string | null; title?: string | null; phone?: string | null; cell?: string | null; email?: string | null }) {
  if (!name && !phone && !cell && !email) return null;
  return (
    <div className="pt-3 mt-3 border-t border-slate-700/60 first:pt-0 first:mt-0 first:border-0">
      {name && (
        <p className="text-slate-200 text-sm font-medium">
          {name}
          {title && <span className="text-slate-400 font-normal"> — {title}</span>}
        </p>
      )}
      {!name && title && <p className="text-slate-400 text-xs mb-1">{title}</p>}
      {phone && (
        <a href={`tel:${phone}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors">
          <span className="text-slate-500 text-xs">☎</span>{phone}
        </a>
      )}
      {cell && (
        <a href={`tel:${cell}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-0.5">
          <span className="text-slate-500 text-xs">📱</span>{cell} <span className="text-slate-500 text-xs">cell</span>
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-0.5">
          <span className="text-slate-500 text-xs">✉</span>{email}
        </a>
      )}
    </div>
  );
}

function TownCard({ townName, county, data }: { townName: string; county: string; data: DirectoryTown | null }) {
  if (!data) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">{townName}</h2>
          <p className="text-slate-400 text-sm">{county} County</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-8 text-center text-slate-500 text-sm">
          Contact data not yet available for this town.
          <br />
          <span className="text-xs mt-1 block text-slate-600">Check back as we continue adding municipalities.</span>
        </div>
      </div>
    );
  }

  const waterAnomalies = data.municipal_anomalies.filter(
    (a) => a.applies_to_water && (a.contact_name || a.contact_phone)
  );
  const sewerAnomalies = data.municipal_anomalies.filter(
    (a) => a.applies_to_sewer && (a.contact_name || a.contact_phone)
  );

  const hasDpw = data.dpw_phone || data.dpw_email || data.dpw_name;
  const hasInspector = data.inspector_name || data.inspector_phone || data.inspector_email;
  // Only show water section if there's something meaningful to display
  const showWater = data.water_district_name || waterAnomalies.length > 0;
  // Only show sewer section if there's something meaningful to display
  const showSewer = data.sewer_district_name || sewerAnomalies.length > 0;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-2xl font-bold">{townName}</h2>
        <p className="text-slate-400 text-sm">{county} County</p>
      </div>

      {/* DPW / Highway — main dept line first, named contacts below */}
      {hasDpw && (
        <SectionCard title="DPW / Highway Department" icon="🏛️">
          {/* Main department line always at top */}
          {data.dpw_phone && (
            <a href={`tel:${data.dpw_phone}`} className="flex items-center gap-2 text-white font-semibold text-base hover:text-amber-300 transition-colors">
              <span className="text-slate-400 text-xs">☎</span>{data.dpw_phone}
            </a>
          )}
          {data.dpw_email && (
            <a href={`mailto:${data.dpw_email}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-1">
              <span className="text-slate-500 text-xs">✉</span>{data.dpw_email}
            </a>
          )}
          {data.dpw_website && (
            <a href={data.dpw_website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-1">
              <span className="text-slate-500 text-xs">🌐</span>{data.dpw_website}
            </a>
          )}
          {data.dpw_phone && (
            <p className="text-slate-500 text-xs mt-2 italic">
              Not sure who to contact? Call the main department line — they&apos;ll get you to the right person.
            </p>
          )}
          {/* Named DPW contact with optional direct/cell lines */}
          {(data.dpw_name || data.dpw_title) && (
            <div className="mt-3 pt-3 border-t border-slate-700/60">
              <p className="text-slate-200 text-sm font-medium mb-1">
                {data.dpw_name}
                {data.dpw_title && <span className="text-slate-400 font-normal"> — {data.dpw_title}</span>}
              </p>
              {data.dpw_direct_phone && (
                <a href={`tel:${data.dpw_direct_phone}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors">
                  <span className="text-slate-500 text-xs">☎</span>{data.dpw_direct_phone} <span className="text-slate-500 text-xs">direct</span>
                </a>
              )}
              {data.dpw_cell_phone && (
                <a href={`tel:${data.dpw_cell_phone}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-0.5">
                  <span className="text-slate-500 text-xs">📱</span>{data.dpw_cell_phone} <span className="text-slate-500 text-xs">cell</span>
                </a>
              )}
            </div>
          )}
        </SectionCard>
      )}

      {/* Additional contacts grouped by department */}
      {(() => {
        const depts = [...new Set(data.contacts.map((c) => c.department))];
        return depts.map((dept) => {
          const deptContacts = data.contacts.filter((c) => c.department === dept);
          return (
            <SectionCard key={dept} title={dept} icon="📞">
              {deptContacts.map((c, i) => (
                <PersonBlock key={i} name={c.name} title={c.title} phone={c.phone} cell={c.cell_phone} email={c.email} />
              ))}
            </SectionCard>
          );
        });
      })()}

      {/* Inspector / Permits — separate division */}
      {hasInspector && (
        <SectionCard title="Inspector / Permits" icon="📋">
          <PersonBlock
            name={data.inspector_name}
            title={data.inspector_title}
            phone={data.inspector_phone}
            cell={data.inspector_cell_phone}
            email={data.inspector_email}
          />
        </SectionCard>
      )}

      {/* Water — only shown when there is actual data */}
      {showWater && (
        <SectionCard title="Water" icon="💧">
          {data.water_district_name && (
            <p className="text-slate-200 text-sm font-medium">
              {data.water_district_name}
            </p>
          )}
          {waterAnomalies.map((a, i) => (
            <div key={i} className={`rounded-lg p-3 mt-3 ${alertColors[a.alert_level]}`}>
              <p className="font-semibold text-xs mb-1">{a.title}</p>
              <p className="text-xs opacity-80 mb-2">{a.description}</p>
              {(a.contact_name || a.contact_phone) && (
                <PersonBlock name={a.contact_name} phone={a.contact_phone} />
              )}
            </div>
          ))}
        </SectionCard>
      )}

      {/* Sewer — only shown when there is actual data */}
      {showSewer && (
        <SectionCard title="Sewer" icon="🔩">
          {data.sewer_district_name && (
            <p className="text-slate-200 text-sm font-medium">
              {data.sewer_district_name}
            </p>
          )}
          {sewerAnomalies.map((a, i) => (
            <div key={i} className={`rounded-lg p-3 mt-3 ${alertColors[a.alert_level]}`}>
              <p className="font-semibold text-xs mb-1">{a.title}</p>
              <p className="text-xs opacity-80 mb-2">{a.description}</p>
              {(a.contact_name || a.contact_phone) && (
                <PersonBlock name={a.contact_name} phone={a.contact_phone} />
              )}
            </div>
          ))}
        </SectionCard>
      )}

      {/* NH DOT Highway District */}
      {data.nhdot_districts && (
        <SectionCard title={`NH DOT — District ${data.nhdot_districts.district_number} (${data.nhdot_districts.hq_city})`} icon="🛣️">
          {data.nhdot_districts.phone && (
            <a href={`tel:${data.nhdot_districts.phone}`} className="flex items-center gap-2 text-white font-semibold text-base hover:text-amber-300 transition-colors">
              <span className="text-slate-400 text-xs">☎</span>{data.nhdot_districts.phone}
            </a>
          )}
          {data.nhdot_districts.email && (
            <a href={`mailto:${data.nhdot_districts.email}`} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm transition-colors mt-1">
              <span className="text-slate-500 text-xs">✉</span>{data.nhdot_districts.email}
            </a>
          )}
        </SectionCard>
      )}
    </div>
  );
}

// Normalize strings for matching: lowercase, strip "county" suffix, "city of" prefix, etc.
function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/\s+county$/i, '')
    .replace(/^city of\s+/i, '')
    .replace(/^town of\s+/i, '')
    .trim();
}

export default function DirectoryClient({ towns }: { towns: DirectoryTown[] }) {
  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
  const [selectedTownName, setSelectedTownName] = useState<string | null>(null);

  // Build lookup map using normalized keys so DB values match constants regardless of formatting
  const townMap = new Map<string, DirectoryTown>();
  for (const t of towns) {
    townMap.set(`${normalize(t.county)}|${normalize(t.town_name)}`, t);
  }

  function lookupTown(county: string, townName: string) {
    return townMap.get(`${normalize(county)}|${normalize(townName)}`) ?? null;
  }

  // — Town contact card view —
  if (selectedCounty && selectedTownName) {
    const data = lookupTown(selectedCounty, selectedTownName);
    return (
      <div className="flex-1 px-4 py-6 max-w-xl mx-auto w-full">
        <button
          onClick={() => setSelectedTownName(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-6 transition-colors"
        >
          ← Back to {selectedCounty} County
        </button>
        <TownCard townName={selectedTownName} county={selectedCounty} data={data} />
      </div>
    );
  }

  // — Town list view —
  if (selectedCounty) {
    const townNames = NH_COUNTIES_AND_TOWNS[selectedCounty] ?? [];
    return (
      <div className="flex-1 px-4 py-6 max-w-xl mx-auto w-full">
        <button
          onClick={() => setSelectedCounty(null)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-2 transition-colors"
        >
          ← All Counties
        </button>
        <h2 className="text-xl font-bold mb-4">{selectedCounty} County</h2>
        <div className="space-y-2">
          {townNames.map((name) => {
            const hasData = lookupTown(selectedCounty, name) !== null;
            return (
              <button
                key={name}
                onClick={() => setSelectedTownName(name)}
                className="w-full text-left bg-slate-800 hover:bg-slate-700 rounded-xl px-4 py-3 transition-colors flex items-center justify-between group"
              >
                <span className="font-medium">{name}</span>
                <span className="flex items-center gap-2">
                  {hasData && (
                    <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">data</span>
                  )}
                  <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-sm">→</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // — County picker view —
  return (
    <div className="flex-1 px-4 py-6 max-w-xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">NH Town Directory</h1>
        <p className="text-slate-400 text-sm">
          DPW, inspector, water, sewer, and highway contacts for every NH municipality.
        </p>
      </div>
      {/* DEBUG — remove once confirmed working */}
      <div className="mb-4 bg-slate-800 rounded-lg p-3 text-xs text-slate-400 font-mono">
        DB towns loaded: {towns.length}
        {towns.length > 0 && (
          <div className="mt-1 text-slate-500">
            {towns.slice(0, 10).map((t) => `${t.county} / ${t.town_name}`).join(' · ')}
            {towns.length > 10 && ` · +${towns.length - 10} more`}
          </div>
        )}
      </div>
      <div className="space-y-2">
        {COUNTIES.map((county) => {
          const total = NH_COUNTIES_AND_TOWNS[county]?.length ?? 0;
          const loaded = towns.filter((t) => normalize(t.county) === normalize(county)).length;
          return (
            <button
              key={county}
              onClick={() => setSelectedCounty(county)}
              className="w-full text-left bg-slate-800 hover:bg-slate-700 rounded-xl px-4 py-3 transition-colors flex items-center justify-between group"
            >
              <span className="font-medium">{county} County</span>
              <span className="flex items-center gap-2">
                {loaded > 0 && (
                  <span className="text-xs text-slate-500">
                    {loaded}/{total} with data
                  </span>
                )}
                <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-sm">→</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
