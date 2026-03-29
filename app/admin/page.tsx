'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Town, MunicipalAnomaly, TownContact, TownPermit } from '@/types';
import * as XLSX from 'xlsx';
import { NH_COUNTIES_AND_TOWNS } from '@/lib/constants';
import CoverageChecklist from '@/components/admin/CoverageChecklist';

// Reverse lookup: town name (lowercase) → county
const TOWN_TO_COUNTY: Record<string, string> = {};
for (const [county, townList] of Object.entries(NH_COUNTIES_AND_TOWNS)) {
  for (const t of townList) {
    TOWN_TO_COUNTY[t.toLowerCase()] = county;
  }
}

function fillCounty(town: Record<string, unknown>): Record<string, unknown> {
  if (town.county) return town;
  const name = String(town.town_name ?? '').toLowerCase();
  const found = TOWN_TO_COUNTY[name];
  return found ? { ...town, county: found } : town;
}

type AdminTab = 'towns' | 'anomalies' | 'extract' | 'moratoriums' | 'coverage' | 'checklist';

const COVERAGE_FIELDS: { key: keyof Town; label: string; category: string }[] = [
  { key: 'dpw_name',               label: 'DPW Contact Name',        category: 'Contact' },
  { key: 'dpw_phone',              label: 'DPW Phone',               category: 'Contact' },
  { key: 'dpw_email',              label: 'DPW Email',               category: 'Contact' },
  { key: 'inspector_name',         label: 'Inspector Name',          category: 'Contact' },
  { key: 'inspector_phone',        label: 'Inspector Phone',         category: 'Contact' },
  { key: 'permit_excavation_cost', label: 'Excavation Permit Cost',  category: 'Permits' },
  { key: 'permit_road_opening_cost', label: 'Road Opening Permit',   category: 'Permits' },
  { key: 'permit_sewer_cost',      label: 'Sewer Permit Cost',       category: 'Permits' },
  { key: 'cutback_inches',         label: 'Cutback Inches',          category: 'Pavement' },
  { key: 'base_course_spec',       label: 'Base Course Spec',        category: 'Pavement' },
  { key: 'surface_course_spec',    label: 'Surface Course Spec',     category: 'Pavement' },
  { key: 'temp_patch_max_days',    label: 'Temp Patch Max Days',     category: 'Pavement' },
  { key: 'asphalt_cost_low',       label: 'Asphalt Cost Estimate',   category: 'Pavement' },
  { key: 'traffic_detail_required', label: 'Traffic Detail Required', category: 'Traffic' },
  { key: 'traffic_min_officers',   label: 'Min Officers',            category: 'Traffic' },
  { key: 'last_verified_date',     label: 'Verified Date',           category: 'Verification' },
  { key: 'verified_by',            label: 'Verified By',             category: 'Verification' },
];

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('towns');
  const [towns, setTowns] = useState<Town[]>([]);
  const [anomalies, setAnomalies] = useState<MunicipalAnomaly[]>([]);
  const [loading, setLoading] = useState(true);
  const [extractMode, setExtractMode] = useState<'text' | 'file' | 'excel'>('text');
  const [extractBulk, setExtractBulk] = useState(false);
  const [extractText, setExtractText] = useState('');
  const [extractFile, setExtractFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState('');
  const [extracted, setExtracted] = useState<Record<string, unknown> | null>(null);
  const [extractedBulk, setExtractedBulk] = useState<Record<string, unknown>[] | null>(null);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkSaved, setBulkSaved] = useState(0);
  const [extractError, setExtractError] = useState('');
  const [extractLogs, setExtractLogs] = useState<{ id: string; created_at: string; file_name: string; town_name: string | null; extracted_data: Record<string, unknown>; saved_to_db: boolean }[]>([]);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [editTown, setEditTown] = useState<Partial<Town> | null>(null);
  const [editContacts, setEditContacts] = useState<Omit<TownContact, 'town_id'>[]>([]);
  const [newContact, setNewContact] = useState({ department: 'Water', name: '', title: '', phone: '', cell_phone: '', email: '' });
  const [editPermits, setEditPermits] = useState<Omit<TownPermit, 'town_id'>[]>([]);
  const [newPermit, setNewPermit] = useState({ permit_type: 'Road Opening', cost: '', cost_unit: 'flat', notes: '' });
  const [townSearch, setTownSearch] = useState('');
  const [expandedCounties, setExpandedCounties] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [expandedTowns, setExpandedTowns] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);
  const excelRef = useRef<HTMLInputElement>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [{ data: t }, { data: a }, { data: logs }] = await Promise.all([
      supabase.from('towns').select('*').order('county').order('town_name'),
      supabase.from('municipal_anomalies').select('*').order('alert_level'),
      supabase.from('extraction_logs').select('*').order('created_at', { ascending: false }),
    ]);
    setTowns(t ?? []);
    setAnomalies(a ?? []);
    setExtractLogs(logs ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleExtract() {
    if (extractMode === 'text' && !extractText.trim()) return;
    if (extractMode === 'file' && !extractFile) return;
    if (extractMode === 'excel' && !excelFile) return;
    setExtracting(true);
    setExtractError('');
    setExtracted(null);
    setExtractedBulk(null);
    setExtractProgress('');
    setBulkSaved(0);

    // Excel: parse client-side, chunk into batches of 25, combine results
    if (extractMode === 'excel' && excelFile) {
      try {
        const buffer = await excelFile.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const allRows: Record<string, unknown>[] = [];
        let headers: string[] = [];
        for (const sheetName of workbook.SheetNames) {
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
          if (rows.length === 0) continue;
          if (headers.length === 0) headers = Object.keys(rows[0]);
          allRows.push(...rows);
        }
        if (allRows.length === 0) {
          setExtractError('Spreadsheet appears to be empty.');
          setExtracting(false);
          return;
        }
        // Drop rows where every cell is blank
        const nonEmptyRows = allRows.filter((r) =>
          headers.some((h) => String(r[h] ?? '').trim() !== '')
        );
        const CHUNK = 25;
        const combined: Record<string, unknown>[] = [];
        const totalBatches = Math.ceil(nonEmptyRows.length / CHUNK);
        for (let i = 0; i < nonEmptyRows.length; i += CHUNK) {
          const batch = nonEmptyRows.slice(i, i + CHUNK);
          const batchNum = Math.floor(i / CHUNK) + 1;
          setExtractProgress(`Batch ${batchNum}/${totalBatches} — rows ${i + 1}–${Math.min(i + CHUNK, nonEmptyRows.length)}…`);
          const lines = [
            headers.join('\t'),
            ...batch.map((r) => headers.map((h) => String(r[h] ?? '')).join('\t')),
          ];
          const result = await callExtractAPI(lines.join('\n'), true, true);
          if (result.error) {
            // Non-JSON response means Claude found no usable data in this batch — skip it
            console.warn(`Batch ${batchNum} skipped:`, result.error);
            continue;
          }
          if (Array.isArray(result.data)) combined.push(...result.data.map(fillCounty));
        }
        setExtractedBulk(combined);
        setExtractProgress(`Done — extracted ${combined.length} towns across ${totalBatches} batch${totalBatches !== 1 ? 'es' : ''}.`);
        await loadData();
      } catch (err) {
        setExtractError(err instanceof Error ? err.message : 'Failed to parse spreadsheet');
      }
      setExtracting(false);
      return;
    }

    const form = new FormData();
    if (extractMode === 'text') {
      form.append('text', extractText);
    } else if (extractFile) {
      form.append('file', extractFile);
    }
    if (extractBulk) form.append('bulk', 'true');
    await runExtraction(form);
  }

  // Low-level API call — returns parsed data or error string, no state side-effects
  async function callExtractAPI(text: string, bulk: boolean, spreadsheet = false): Promise<{ data?: unknown; error?: string }> {
    try {
      const form = new FormData();
      form.append('text', text);
      if (bulk) form.append('bulk', 'true');
      if (spreadsheet) form.append('type', 'spreadsheet');
      const res = await fetch('/api/admin/extract', { method: 'POST', body: form });
      if (!res.ok || !res.body) {
        const t = await res.text();
        return { error: `Server error (${res.status}): ${t.slice(0, 200)}` };
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
      }
      if (accumulated.includes('__ERROR__:')) {
        return { error: accumulated.split('__ERROR__:')[1]?.trim() ?? 'Extraction failed' };
      }
      const start = Math.min(...['[', '{'].map(c => accumulated.indexOf(c)).filter(i => i !== -1));
      const end = Math.max(accumulated.lastIndexOf(']'), accumulated.lastIndexOf('}'));
      const cleaned = start !== Infinity && end !== -1 ? accumulated.slice(start, end + 1) : accumulated.trim();
      try {
        return { data: JSON.parse(cleaned) };
      } catch {
        // Claude returned prose instead of JSON — treat as empty batch
        return { error: accumulated.slice(0, 120) };
      }
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Network error' };
    }
  }

  async function runExtraction(form: FormData) {
    try {
      const res = await fetch('/api/admin/extract', { method: 'POST', body: form });
      if (!res.ok || !res.body) {
        const text = await res.text();
        setExtractError(`Server error (${res.status}): ${text.slice(0, 500)}`);
        setExtracting(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setExtractProgress(accumulated);
      }

      if (accumulated.includes('__ERROR__:')) {
        const msg = accumulated.split('__ERROR__:')[1]?.trim() ?? 'Extraction failed';
        setExtractError(msg);
        setExtracting(false);
        return;
      }

      const start = Math.min(...['[', '{'].map(c => accumulated.indexOf(c)).filter(i => i !== -1));
      const end = Math.max(accumulated.lastIndexOf(']'), accumulated.lastIndexOf('}'));
      const cleaned = start !== Infinity && end !== -1 ? accumulated.slice(start, end + 1) : accumulated.trim();
      try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          setExtractedBulk(parsed.map(fillCounty));
        } else {
          const filled = fillCounty(parsed);
          setExtracted(filled);
          await openEditTown(filled);
        }
        await loadData();
      } catch {
        setExtractError('Could not parse extracted data — check the raw output below.');
        setExtractProgress(accumulated);
      }
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Network error');
    }

    setExtracting(false);
  }

  async function openEditTown(town: Partial<Town> & { permits?: unknown; additional_contacts?: unknown }) {
    setEditTown(town);
    setSaveError('');
    setEditContacts([]);
    setEditPermits([]);
    setNewContact({ department: 'Water', name: '', title: '', phone: '', cell_phone: '', email: '' });
    setNewPermit({ permit_type: 'Road Opening', cost: '', cost_unit: 'flat', notes: '' });
    if (town.id) {
      const supabase = createClient();
      const [{ data: contacts }, { data: permits }] = await Promise.all([
        supabase.from('town_contacts').select('id, department, name, title, phone, cell_phone, email, sort_order').eq('town_id', town.id).order('department').order('sort_order'),
        supabase.from('town_permits').select('id, permit_type, cost, cost_unit, notes, sort_order').eq('town_id', town.id).order('sort_order'),
      ]);
      setEditContacts((contacts ?? []) as Omit<TownContact, 'town_id'>[]);
      setEditPermits((permits ?? []) as Omit<TownPermit, 'town_id'>[]);
    } else {
      if (Array.isArray(town.permits)) {
        setEditPermits(
          (town.permits as Record<string, unknown>[]).map((p, i) => ({
            id: '',
            permit_type: String(p.permit_type ?? ''),
            cost: p.cost != null ? Number(p.cost) : null,
            cost_unit: String(p.cost_unit ?? 'flat'),
            notes: p.notes ? String(p.notes) : null,
            sort_order: i,
          }))
        );
      }
      if (Array.isArray(town.additional_contacts)) {
        setEditContacts(
          (town.additional_contacts as Record<string, unknown>[]).map((c, i) => ({
            id: '',
            department: String(c.department ?? 'DPW / Highway'),
            name: c.name ? String(c.name) : null,
            title: c.title ? String(c.title) : null,
            phone: c.phone ? String(c.phone) : null,
            cell_phone: c.cell_phone ? String(c.cell_phone) : null,
            email: c.email ? String(c.email) : null,
            sort_order: i,
          }))
        );
      }
    }
  }

  async function handleSaveTown() {
    if (!editTown) return;
    setSaving(true);
    setSaveError('');
    const { anomalies: _anomalies, permits: _permits, additional_contacts: _ac, ...townData } = editTown as Record<string, unknown>;
    const supabase = createClient();
    let townId = editTown.id;
    if (townId) {
      const { error } = await supabase.from('towns').update(townData).eq('id', townId);
      if (error) { setSaveError(error.message); setSaving(false); return; }
    } else {
      // Look up existing town by name first to avoid duplicate records when county differs
      const { data: existing } = await supabase
        .from('towns')
        .select('id')
        .eq('town_name', townData.town_name as string)
        .maybeSingle();
      if (existing?.id) {
        // Town already exists — update it in place
        townId = existing.id;
        const { error } = await supabase.from('towns').update(townData).eq('id', townId);
        if (error) { setSaveError(error.message); setSaving(false); return; }
      } else {
        const { data, error } = await supabase
          .from('towns')
          .insert(townData)
          .select('id')
          .single();
        if (error) { setSaveError(error.message); setSaving(false); return; }
        townId = data?.id;
      }
    }
    // Save contacts and permits: delete all then re-insert
    if (townId) {
      await Promise.all([
        supabase.from('town_contacts').delete().eq('town_id', townId),
        supabase.from('town_permits').delete().eq('town_id', townId),
      ]);
      const contactsToInsert = editContacts.filter((c) => c.name || c.phone || c.cell_phone || c.email).map((c, i) => ({
        town_id: townId, department: c.department, name: c.name ?? null,
        title: c.title ?? null, phone: c.phone ?? null, cell_phone: c.cell_phone ?? null,
        email: c.email ?? null, sort_order: i,
      }));
      const permitsToInsert = editPermits.filter((p) => p.permit_type).map((p, i) => ({
        town_id: townId, permit_type: p.permit_type,
        cost: p.cost != null ? Number(p.cost) : null,
        cost_unit: p.cost_unit ?? 'flat',
        notes: p.notes ?? null, sort_order: i,
      }));
      const [contactResult, permitResult] = await Promise.all([
        contactsToInsert.length > 0 ? supabase.from('town_contacts').insert(contactsToInsert) : Promise.resolve({ error: null }),
        permitsToInsert.length > 0 ? supabase.from('town_permits').insert(permitsToInsert) : Promise.resolve({ error: null }),
      ]);
      if (permitResult?.error) { setSaveError(`Permit save failed: ${permitResult.error.message}`); setSaving(false); return; }
      if (contactResult?.error) { setSaveError(`Contact save failed: ${contactResult.error.message}`); setSaving(false); return; }
    }
    // Mark extraction log as saved
    const matchingLog = extractLogs.find(
      l => !l.saved_to_db && l.town_name === (townData.town_name as string ?? null)
    );
    if (matchingLog) {
      await supabase.from('extraction_logs').update({ saved_to_db: true }).eq('id', matchingLog.id);
    }
    setSaving(false);
    setEditTown(null);
    await loadData();
  }

  async function toggleMoratorium(town: Town) {
    alert(`Moratorium toggle for ${town.town_name} — update the roads table for the specific road.`);
  }

  const TABS: { id: AdminTab; label: string }[] = [
    { id: 'towns', label: 'Towns' },
    { id: 'checklist', label: '✅ Progress' },
    { id: 'coverage', label: 'Coverage' },
    { id: 'anomalies', label: 'Anomalies' },
    { id: 'extract', label: 'AI Extract' },
    { id: 'moratoriums', label: 'Moratoriums' },
  ];

  return (
    <div className="min-h-screen bg-[#080f1e]">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/">
            <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
          </a>
          <span className="font-bold">Admin</span>
        </div>
        <button onClick={() => router.push('/')} className="text-slate-400 hover:text-slate-100 text-sm">
          ← Back to App
        </button>
      </header>

      {/* Tabs */}
      <div className="bg-slate-900 border-b border-slate-800 px-4">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {loading && (
          <div className="text-slate-400 text-center py-12">Loading...</div>
        )}

        {/* Towns Tab */}
        {!loading && tab === 'towns' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Towns ({towns.length})</h2>
              <button
                onClick={() => openEditTown({})}
                className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-4 py-2 rounded-xl text-sm"
              >
                + Add Town
              </button>
            </div>

            {/* Search */}
            <input
              type="text"
              value={townSearch}
              onChange={(e) => {
                setTownSearch(e.target.value);
                if (e.target.value.trim()) {
                  // Auto-expand all counties when searching
                  setExpandedCounties(new Set([...new Set(towns.map(t => t.county))]));
                }
              }}
              placeholder="Search towns..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500 mb-4"
            />

            {/* Verification Dashboard */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-green-400">
                  {towns.filter(t => t.last_verified_date).length}
                </div>
                <div className="text-slate-400 text-xs mt-1">Verified</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-orange-400">
                  {towns.filter(t => !t.last_verified_date).length}
                </div>
                <div className="text-slate-400 text-xs mt-1">Pending</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-slate-300">{towns.length}</div>
                <div className="text-slate-400 text-xs mt-1">Total</div>
              </div>
            </div>

            {/* County folders */}
            {(() => {
              const search = townSearch.trim().toLowerCase();
              const byCounty = towns.reduce<Record<string, Town[]>>((acc, t) => {
                (acc[t.county] = acc[t.county] ?? []).push(t);
                return acc;
              }, {});
              return (
                <div className="space-y-2">
                  {Object.entries(byCounty).sort(([a], [b]) => a.localeCompare(b)).map(([county, countyTowns]) => {
                    const filtered = search
                      ? countyTowns.filter(t => t.town_name.toLowerCase().includes(search))
                      : countyTowns;
                    if (search && filtered.length === 0) return null;
                    const isOpen = expandedCounties.has(county);
                    return (
                      <div key={county} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <button
                          onClick={() => setExpandedCounties(prev => {
                            const next = new Set(prev);
                            next.has(county) ? next.delete(county) : next.add(county);
                            return next;
                          })}
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
                        >
                          <span className="flex items-center gap-2 font-semibold text-sm">
                            <span className="text-slate-500">{isOpen ? '▾' : '▸'}</span>
                            📁 {county} County
                            <span className="text-slate-500 font-normal text-xs">({filtered.length})</span>
                          </span>
                          <span className="flex gap-2 text-xs">
                            <span className="text-green-400">{filtered.filter(t => t.last_verified_date).length} verified</span>
                            {filtered.filter(t => !t.last_verified_date).length > 0 && (
                              <span className="text-orange-400">{filtered.filter(t => !t.last_verified_date).length} pending</span>
                            )}
                          </span>
                        </button>
                        {(isOpen || search) && (
                          <div className="border-t border-slate-800 divide-y divide-slate-800/60">
                            {filtered.map((town) => (
                              <div
                                key={town.id}
                                className="px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="font-medium text-sm truncate">{town.town_name}</span>
                                  {town.last_verified_date ? (
                                    <span className="text-xs bg-green-700/40 text-green-400 px-2 py-0.5 rounded-full shrink-0">
                                      ✓ {new Date(town.last_verified_date).toLocaleDateString()}
                                    </span>
                                  ) : (
                                    <span className="text-xs bg-orange-700/30 text-orange-400 px-2 py-0.5 rounded-full shrink-0">
                                      Pending
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={() => openEditTown(town)}
                                  className="text-amber-400 hover:text-amber-300 text-xs font-semibold shrink-0"
                                >
                                  Edit
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* Checklist Tab */}
        {tab === 'checklist' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-lg font-bold mb-1">Data Collection Progress</h2>
            <p className="text-slate-400 text-sm mb-6">
              Check off each category as you complete it. Towns sorted by population — most populated unfinished towns appear first.
            </p>
            <CoverageChecklist />
          </div>
        )}

        {/* Coverage Tab */}
        {!loading && tab === 'coverage' && (() => {
          const byCounty = towns.reduce<Record<string, Town[]>>((acc, t) => {
            (acc[t.county] = acc[t.county] ?? []).push(t);
            return acc;
          }, {});
          const totalFields = COVERAGE_FIELDS.length;
          const overallFilled = towns.reduce((sum, t) => sum + COVERAGE_FIELDS.filter(f => t[f.key] != null && t[f.key] !== '').length, 0);
          const overallTotal = towns.length * totalFields;

          return (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Data Coverage</h2>
                <span className="text-slate-400 text-sm">
                  {overallFilled} / {overallTotal} fields filled across {towns.length} towns
                </span>
              </div>

              {/* Overall progress bar */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Overall completeness</span>
                  <span>{Math.round((overallFilled / overallTotal) * 100)}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full transition-all"
                    style={{ width: `${(overallFilled / overallTotal) * 100}%` }}
                  />
                </div>
              </div>

              {Object.entries(byCounty).sort().map(([county, countyTowns]) => (
                <div key={county} className="mb-6">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">
                    {county} County
                  </h3>
                  <div className="space-y-2">
                    {countyTowns.map((town) => {
                      const filled = COVERAGE_FIELDS.filter(f => town[f.key] != null && town[f.key] !== '').length;
                      const pct = Math.round((filled / totalFields) * 100);
                      const isExpanded = expandedTowns.has(town.id);
                      const categories = [...new Set(COVERAGE_FIELDS.map(f => f.category))];

                      return (
                        <div key={town.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                          {/* Town row */}
                          <div
                            className="px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 transition-colors"
                            onClick={() => setExpandedTowns(prev => {
                              const next = new Set(prev);
                              next.has(town.id) ? next.delete(town.id) : next.add(town.id);
                              return next;
                            })}
                          >
                            <span className="text-slate-400 text-sm w-4">{isExpanded ? '▾' : '▸'}</span>
                            <span className="font-semibold flex-1">{town.town_name}</span>
                            <div className="flex items-center gap-3">
                              <div className="w-24 bg-slate-700 rounded-full h-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className={`text-xs font-bold w-10 text-right ${pct === 100 ? 'text-green-400' : pct >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                                {pct}%
                              </span>
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditTown(town); }}
                                className="text-xs text-amber-400 hover:text-amber-300 font-semibold ml-2"
                              >
                                Edit
                              </button>
                            </div>
                          </div>

                          {/* Expanded checklist */}
                          {isExpanded && (
                            <div className="border-t border-slate-800 px-4 py-4 grid grid-cols-1 gap-4">
                              {categories.map(cat => (
                                <div key={cat}>
                                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{cat}</p>
                                  <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                                    {COVERAGE_FIELDS.filter(f => f.category === cat).map(f => {
                                      const val = town[f.key];
                                      const haVal = val != null && val !== '';
                                      return (
                                        <div key={f.key} className="flex items-center gap-2 text-sm">
                                          <span className={haVal ? 'text-green-400' : 'text-red-500'}>
                                            {haVal ? '✓' : '✗'}
                                          </span>
                                          <span className={haVal ? 'text-slate-300' : 'text-slate-500'}>
                                            {f.label}
                                          </span>
                                          {haVal && (
                                            <span className="text-slate-600 text-xs truncate max-w-[100px]">
                                              {String(val)}
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Anomalies Tab */}
        {!loading && tab === 'anomalies' && (
          <div>
            <h2 className="text-xl font-bold mb-4">Municipal Anomalies ({anomalies.length})</h2>
            <div className="space-y-2">
              {anomalies.map((a) => (
                <div
                  key={a.id}
                  className={`border rounded-xl px-4 py-3 ${
                    a.alert_level === 'red' ? 'bg-red-950/40 border-red-700' :
                    a.alert_level === 'orange' ? 'bg-orange-950/40 border-orange-700' :
                    'bg-blue-950/40 border-blue-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full mr-2 ${
                        a.alert_level === 'red' ? 'bg-red-600 text-white' :
                        a.alert_level === 'orange' ? 'bg-orange-500 text-white' :
                        'bg-blue-600 text-white'
                      }`}>{a.alert_level}</span>
                      <span className="font-semibold">{a.title}</span>
                      <p className="text-slate-400 text-sm mt-1">{a.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Extract Tab */}
        {tab === 'extract' && (
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold mb-2">AI Document Extraction</h2>
            <p className="text-slate-400 text-sm mb-6">
              Upload a PDF or photo of a town spec document, permit fee schedule, or engineering standard.
              Claude AI will automatically extract all relevant data fields.
            </p>

            {/* Bulk toggle */}
            <div className="flex items-center gap-3 mb-4 p-3 bg-slate-800/50 rounded-xl">
              <input
                type="checkbox"
                id="bulkMode"
                checked={extractBulk}
                onChange={(e) => setExtractBulk(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              <label htmlFor="bulkMode" className="text-sm text-slate-300">
                <span className="font-semibold">Bulk mode</span>
                <span className="text-slate-500 ml-2">— extract all municipalities from a spreadsheet or contact list</span>
              </label>
            </div>

            {/* Mode tabs */}
            <div className="flex gap-1 bg-slate-800 rounded-xl p-1 mb-4">
              <button
                onClick={() => setExtractMode('text')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${extractMode === 'text' ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Paste Text ⚡
              </button>
              <button
                onClick={() => setExtractMode('excel')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${extractMode === 'excel' ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Excel / CSV
              </button>
              <button
                onClick={() => setExtractMode('file')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${extractMode === 'file' ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Image / PDF
              </button>
            </div>

            {extractMode === 'text' ? (
              <div className="mb-4">
                <p className="text-slate-500 text-xs mb-2">Open the PDF → Select All → Copy → Paste here</p>
                <textarea
                  value={extractText}
                  onChange={(e) => setExtractText(e.target.value)}
                  placeholder="Paste town spec document text here..."
                  rows={10}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-amber-500 resize-y"
                />
              </div>
            ) : extractMode === 'excel' ? (
              <div className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center mb-4">
                <div className="text-4xl mb-3">📊</div>
                <input
                  ref={excelRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    setExtractError('');
                    setExcelFile(e.target.files?.[0] ?? null);
                  }}
                />
                <button
                  onClick={() => excelRef.current?.click()}
                  className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  {excelFile ? excelFile.name : 'Choose Spreadsheet'}
                </button>
                <p className="text-slate-500 text-xs mt-2">.xlsx · .xls · .csv — all sheets imported</p>
                <p className="text-slate-600 text-xs mt-1">Bulk mode auto-enabled — extracts every town in the file</p>
              </div>
            ) : (
              <div className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center mb-4">
                <div className="text-4xl mb-3">📷</div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (f && f.size > 20 * 1024 * 1024) {
                      setExtractError(`File is ${(f.size / 1024 / 1024).toFixed(1)} MB — try the Paste Text tab instead.`);
                      setExtractFile(null);
                      if (fileRef.current) fileRef.current.value = '';
                    } else {
                      setExtractError('');
                      setExtractFile(f);
                    }
                  }}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  {extractFile ? extractFile.name : 'Choose Image'}
                </button>
                <p className="text-slate-500 text-xs mt-2">PDF, JPG, PNG · Max 20 MB</p>
              </div>
            )}

            <button
              onClick={handleExtract}
              disabled={(extractMode === 'text' ? !extractText.trim() : extractMode === 'excel' ? !excelFile : !extractFile) || extracting}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-900 font-bold py-4 rounded-2xl transition-colors mb-4"
            >
              {extracting ? 'Extracting...' : 'Extract Data'}
            </button>

            {extracting && extractProgress && (
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mb-4">
                <p className="text-xs text-slate-500 mb-2">Reading document...</p>
                <pre className="text-xs text-slate-400 overflow-auto max-h-48 whitespace-pre-wrap break-all">
                  {extractProgress}
                </pre>
              </div>
            )}

            {extractError && (
              <div className="bg-red-900/40 border border-red-700 rounded-xl p-4 text-red-300 text-sm mb-4">
                {extractError}
                {extractProgress && (
                  <pre className="mt-2 text-xs text-red-400 overflow-auto max-h-32 whitespace-pre-wrap">{extractProgress.slice(0, 500)}</pre>
                )}
              </div>
            )}

            {extractedBulk && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-green-400">{extractedBulk.length} Municipalities Extracted</h3>
                  <button
                    onClick={async () => {
                      setBulkSaving(true);
                      const supabase = createClient();
                      let saved = 0;
                      for (const raw of extractedBulk) {
                        const town = fillCounty(raw as Record<string, unknown>);
                        const { anomalies: _a, permits: permitsArr, additional_contacts: additionalContacts, ...townData } = town as Record<string, unknown>;
                        const { data: upserted, error } = await supabase
                          .from('towns')
                          .upsert(townData, { onConflict: 'town_name,county' })
                          .select('id')
                          .single();
                        if (!error && upserted) {
                          saved++;
                          // Save permits array to town_permits if present
                          if (Array.isArray(permitsArr) && permitsArr.length > 0) {
                            await supabase.from('town_permits').delete().eq('town_id', upserted.id);
                            await supabase.from('town_permits').insert(
                              permitsArr.map((p: Record<string, unknown>, i: number) => ({
                                town_id: upserted.id,
                                permit_type: p.permit_type,
                                cost: p.cost ?? null,
                                cost_unit: p.cost_unit ?? 'flat',
                                notes: p.notes ?? null,
                                sort_order: i,
                              }))
                            );
                          }
                          // Save additional_contacts to town_contacts if present
                          if (Array.isArray(additionalContacts) && additionalContacts.length > 0) {
                            await supabase.from('town_contacts').delete().eq('town_id', upserted.id);
                            await supabase.from('town_contacts').insert(
                              additionalContacts.map((c: Record<string, unknown>, i: number) => ({
                                town_id: upserted.id,
                                department: c.department ?? 'DPW / Highway',
                                name: c.name ?? null,
                                title: c.title ?? null,
                                phone: c.phone ?? null,
                                cell_phone: c.cell_phone ?? null,
                                email: c.email ?? null,
                                sort_order: i,
                              }))
                            );
                          }
                          await supabase
                            .from('extraction_logs')
                            .update({ saved_to_db: true })
                            .eq('town_name', townData.town_name as string)
                            .eq('saved_to_db', false);
                        }
                      }
                      setBulkSaved(saved);
                      setBulkSaving(false);
                      await loadData();
                    }}
                    disabled={bulkSaving}
                    className="bg-green-600 hover:bg-green-500 disabled:opacity-60 text-white font-bold px-4 py-2 rounded-xl text-sm"
                  >
                    {bulkSaving ? `Saving... (${bulkSaved}/${extractedBulk.length})` : `Save All ${extractedBulk.length} to Database`}
                  </button>
                </div>
                {bulkSaved > 0 && !bulkSaving && (
                  <p className="text-green-400 text-sm mb-3">✓ {bulkSaved} of {extractedBulk.length} saved successfully</p>
                )}
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {extractedBulk.map((town, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-semibold text-sm">{String(town.town_name ?? 'Unknown')}</span>
                        {town.county && <span className="text-slate-500 text-xs ml-2">{String(town.county)} County</span>}
                      </div>
                      <div className="text-xs text-slate-500 flex gap-3">
                        {town.dpw_phone && <span>📞 {String(town.dpw_phone)}</span>}
                        {town.dpw_email && <span>✉ {String(town.dpw_email)}</span>}
                        {town.permit_online_url && <span>🌐 URL</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {extracted && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-green-400">Extracted Data</h3>
                  <button
                    onClick={handleSaveTown}
                    disabled={saving}
                    className="bg-green-600 hover:bg-green-500 text-white font-bold px-4 py-2 rounded-xl text-sm"
                  >
                    {saving ? 'Saving...' : 'Save to Database'}
                  </button>
                </div>
                <pre className="bg-slate-900 border border-slate-700 rounded-xl p-4 text-xs text-slate-300 overflow-auto max-h-96">
                  {JSON.stringify(extracted, null, 2)}
                </pre>
              </div>
            )}

            {/* Extraction History — grouped by county → town */}
            {extractLogs.length > 0 && (() => {
              // Group logs by county then town
              const byCounty = extractLogs.reduce<Record<string, Record<string, typeof extractLogs>>>((acc, log) => {
                const county = (log.extracted_data?.county as string) || 'Unknown County';
                const town = log.town_name || 'Unknown Town';
                if (!acc[county]) acc[county] = {};
                if (!acc[county][town]) acc[county][town] = [];
                acc[county][town].push(log);
                return acc;
              }, {});

              return (
                <div className="mt-8">
                  <h3 className="font-bold text-slate-200 mb-3">Extraction History ({extractLogs.length})</h3>
                  <div className="space-y-4">
                    {Object.entries(byCounty).sort(([a], [b]) => a.localeCompare(b)).map(([county, towns]) => (
                      <div key={county} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        {/* County header */}
                        <div className="px-4 py-2 bg-slate-800 border-b border-slate-700">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">📁 {county} County</span>
                        </div>
                        <div className="divide-y divide-slate-800">
                          {Object.entries(towns).sort(([a], [b]) => a.localeCompare(b)).map(([town, logs]) => (
                            <div key={town}>
                              {/* Town header */}
                              <div className="px-4 py-2 bg-slate-850 flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-300">📄 {town}</span>
                                <span className="text-xs text-slate-500">({logs.length} extraction{logs.length !== 1 ? 's' : ''})</span>
                              </div>
                              {/* Log entries */}
                              {logs.map((log) => (
                                <div key={log.id} className="border-t border-slate-800/50">
                                  <div
                                    className="px-6 py-2.5 flex items-center gap-3 cursor-pointer hover:bg-slate-800/40 transition-colors"
                                    onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                                  >
                                    <span className="text-slate-500 text-xs w-3">{expandedLog === log.id ? '▾' : '▸'}</span>
                                    <span className="text-slate-500 text-xs truncate flex-1">{log.file_name}</span>
                                    <span className="text-slate-600 text-xs shrink-0">
                                      {new Date(log.created_at).toLocaleDateString()} {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${log.saved_to_db ? 'bg-green-800/50 text-green-400' : 'bg-slate-700 text-slate-400'}`}>
                                      {log.saved_to_db ? 'Saved' : 'Not saved'}
                                    </span>
                                  </div>
                                  {expandedLog === log.id && (
                                    <div className="px-6 pb-4">
                                      <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs text-slate-400">Full extracted data</span>
                                        {!log.saved_to_db && (
                                          <button
                                            onClick={async () => {
                                              await openEditTown(log.extracted_data as Partial<Town>);
                                              const supabase = createClient();
                                              await supabase.from('extraction_logs').update({ saved_to_db: true }).eq('id', log.id);
                                              await loadData();
                                            }}
                                            className="text-xs bg-green-700 hover:bg-green-600 text-white font-bold px-3 py-1.5 rounded-lg"
                                          >
                                            Load into Editor
                                          </button>
                                        )}
                                      </div>
                                      <pre className="bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-300 overflow-auto max-h-64">
                                        {JSON.stringify(log.extracted_data, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Moratoriums Tab */}
        {!loading && tab === 'moratoriums' && (
          <div>
            <h2 className="text-xl font-bold mb-2">Moratorium Management</h2>
            <p className="text-slate-400 text-sm mb-6">
              Manage active pavement moratoriums by town. Moratoriums are tracked per-road in the roads table.
            </p>
            <div className="space-y-2">
              {towns.map((town) => (
                <div
                  key={town.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold">{town.town_name}</span>
                    <span className="text-slate-400 text-sm ml-2">{town.county}</span>
                  </div>
                  <button
                    onClick={() => toggleMoratorium(town)}
                    className="text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-colors"
                  >
                    Manage Roads
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Edit Town Modal */}
        {editTown !== null && (
          <div className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 overflow-y-auto p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg my-8">
              <div className="flex items-center justify-between p-5 border-b border-slate-800">
                <h3 className="font-bold text-lg">{editTown.id ? 'Edit Town' : 'Add Town'}</h3>
                <button onClick={() => setEditTown(null)} className="text-slate-400 hover:text-slate-100 text-xl">×</button>
              </div>
              <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                {/* ── General ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-1">General</p>
                {(
                  [['town_name','Town Name'],['county','County']] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">{label}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}

                {/* ── DPW / Highway ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">DPW / Highway</p>
                {(
                  [['dpw_phone','Telephone Number'],['dpw_direct_phone','Direct Phone'],['dpw_cell_phone','Cell Phone'],['dpw_email','Dept Email'],['dpw_website','DPW / Town Website URL'],['dpw_name','Director / Contact Name'],['dpw_title','Title (e.g. Public Works Director)'],['sewer_district_name','Sewer District Name'],['water_district_name','Water District Name']] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">{label}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}

                {/* ── Inspector / Permits ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Inspector / Permits</p>
                {(
                  [['inspector_name','Inspector Name'],['inspector_title','Title (e.g. City Engineer)'],['inspector_phone','Phone'],['inspector_cell_phone','Cell Phone'],['inspector_email','Email']] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">{label}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}

                {/* ── Permit Costs ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Permit Costs</p>
                {(
                  [['permit_excavation_cost','Excavation Permit ($)'],['permit_road_opening_cost','Road Opening Permit ($)'],['permit_sewer_cost','Sewer Permit ($)']] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">{label}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}

                {/* ── Pavement ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Pavement</p>
                {(
                  [['cutback_inches','Cutback Inches'],['temp_patch_max_days','Temp Patch Max Days'],['base_course_spec','Base Course Spec'],['surface_course_spec','Surface Course Spec'],['asphalt_cost_low','Asphalt Cost Low'],['asphalt_cost_high','Asphalt Cost High'],['traffic_min_officers','Min Officers']] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">{label}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}

                {/* ── Notes ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Notes</p>
                {(['verified_by','notes'] as (keyof Town)[]).map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 capitalize">{field.replace(/_/g,' ')}</label>
                    <input type="text" value={(editTown as Record<string,unknown>)[field] as string ?? ''} onChange={(e) => setEditTown({...editTown,[field]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                ))}
                {/* Boolean fields */}
                {(
                  [
                    ['saw_cut_required', 'Saw Cut Required'],
                    ['infrared_required', 'Infrared Required'],
                    ['town_does_final_paving', 'Town Does Final Paving'],
                    ['traffic_detail_required', 'Traffic Detail Required'],
                    ['has_municipal_sewer', 'Has Municipal Sewer'],
                    ['has_municipal_water', 'Has Municipal Water'],
                    ['owns_row_utilities', 'Owns ROW Utilities'],
                  ] as [keyof Town, string][]
                ).map(([field, label]) => (
                  <div key={field} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={field}
                      checked={Boolean((editTown as Record<string, unknown>)[field])}
                      onChange={(e) => setEditTown({ ...editTown, [field]: e.target.checked })}
                      className="w-4 h-4 accent-amber-500"
                    />
                    <label htmlFor={field} className="text-sm text-slate-300">{label}</label>
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Last Verified Date</label>
                  <input
                    type="date"
                    value={editTown.last_verified_date ?? ''}
                    onChange={(e) => setEditTown({ ...editTown, last_verified_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* ── Additional Department Contacts ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Additional Contacts</p>
                <p className="text-slate-600 text-xs">Water dept, City Engineer, Highway, etc. Each gets its own card in the directory.</p>

                {editContacts.map((c, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-700 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400">{c.department}</span>
                      <button onClick={() => setEditContacts(editContacts.filter((_, j) => j !== i))} className="text-slate-500 hover:text-red-400 text-sm">✕</button>
                    </div>
                    {['name','title','phone','cell_phone','email'].map((f) => (
                      <input key={f} type="text" placeholder={f === 'cell_phone' ? 'Cell Phone' : f.charAt(0).toUpperCase()+f.slice(1)} value={(c as Record<string,unknown>)[f] as string ?? ''} onChange={(e) => setEditContacts(editContacts.map((x,j) => j===i ? {...x,[f]:e.target.value} : x))} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                    ))}
                  </div>
                ))}

                {/* Add new contact */}
                <div className="bg-slate-900 border border-dashed border-slate-600 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-slate-500 font-semibold">Add Contact</p>
                  <select value={newContact.department} onChange={(e) => setNewContact({...newContact, department: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500">
                    {['Water','Sewer','Highway','Engineering','Building / Code','Planning','Fire','Other'].map(d => <option key={d}>{d}</option>)}
                  </select>
                  {['name','title','phone','cell_phone','email'].map((f) => (
                    <input key={f} type="text" placeholder={f === 'cell_phone' ? 'Cell Phone' : f.charAt(0).toUpperCase()+f.slice(1)} value={(newContact as Record<string,unknown>)[f] as string ?? ''} onChange={(e) => setNewContact({...newContact,[f]:e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500" />
                  ))}
                  <button
                    onClick={() => {
                      if (!newContact.name && !newContact.phone && !newContact.cell_phone) return;
                      setEditContacts([...editContacts, { id: '', ...newContact, sort_order: editContacts.length }]);
                      setNewContact({ department: 'Water', name: '', title: '', phone: '', cell_phone: '', email: '' });
                    }}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 rounded-lg text-sm transition-colors"
                  >
                    + Add
                  </button>
                </div>

                {/* ── Permit Costs (flexible) ── */}
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2">Permit Costs</p>
                <p className="text-slate-600 text-xs">Add each permit type with its cost. These show on the results page.</p>

                {editPermits.map((p, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-700 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400">{p.permit_type}</span>
                      <button onClick={() => setEditPermits(editPermits.filter((_, j) => j !== i))} className="text-slate-500 hover:text-red-400 text-sm">✕</button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Cost"
                        value={p.cost ?? ''}
                        onChange={(e) => setEditPermits(editPermits.map((x, j) => j === i ? { ...x, cost: e.target.value ? Number(e.target.value) : null } : x))}
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                      />
                      <select
                        value={p.cost_unit}
                        onChange={(e) => setEditPermits(editPermits.map((x, j) => j === i ? { ...x, cost_unit: e.target.value } : x))}
                        className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                      >
                        {['flat','per_sqft','per_lf','per_day','other'].map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Notes (optional)"
                      value={p.notes ?? ''}
                      onChange={(e) => setEditPermits(editPermits.map((x, j) => j === i ? { ...x, notes: e.target.value } : x))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>
                ))}

                {/* Add new permit */}
                <div className="bg-slate-900 border border-dashed border-slate-600 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-slate-500 font-semibold">Add Permit</p>
                  <select
                    value={newPermit.permit_type}
                    onChange={(e) => setNewPermit({ ...newPermit, permit_type: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  >
                    {['Road Opening','Excavation','Sewer Connection','Water Connection','Driveway / Curb Cut','Building','Electrical','Other'].map(d => <option key={d}>{d}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Cost ($)"
                      value={newPermit.cost}
                      onChange={(e) => setNewPermit({ ...newPermit, cost: e.target.value })}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                    />
                    <select
                      value={newPermit.cost_unit}
                      onChange={(e) => setNewPermit({ ...newPermit, cost_unit: e.target.value })}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                    >
                      {['flat','per_sqft','per_lf','per_day','other'].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Notes (optional)"
                    value={newPermit.notes}
                    onChange={(e) => setNewPermit({ ...newPermit, notes: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={() => {
                      setEditPermits([...editPermits, { id: '', permit_type: newPermit.permit_type, cost: newPermit.cost ? Number(newPermit.cost) : null, cost_unit: newPermit.cost_unit, notes: newPermit.notes || null, sort_order: editPermits.length }]);
                      setNewPermit({ permit_type: 'Road Opening', cost: '', cost_unit: 'flat', notes: '' });
                    }}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 rounded-lg text-sm transition-colors"
                  >
                    + Add Permit
                  </button>
                </div>
              </div>
              {saveError && (
                <div className="px-5 pb-3 text-red-400 text-sm">{saveError}</div>
              )}
              <div className="p-5 border-t border-slate-800 flex gap-3">
                <button
                  onClick={handleSaveTown}
                  disabled={saving}
                  className="flex-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-900 font-bold py-3 rounded-xl transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Town'}
                </button>
                <button
                  onClick={() => { setEditTown(null); setSaveError(''); }}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
