import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import DirectoryClient from '@/components/directory/DirectoryClient';

export const dynamic = 'force-dynamic';

export default async function DirectoryPage() {
  const supabase = await createClient();

  const [
    { data: towns, error: townsError },
    { data: anomalies, error: anomaliesError },
    { data: districts, error: districtsError },
    { data: contacts, error: contactsError },
  ] = await Promise.all([
    supabase
      .from('towns')
      .select(
        'id, town_name, county, nhdot_district_id, dpw_name, dpw_title, dpw_phone, dpw_direct_phone, dpw_cell_phone, dpw_email, dpw_website, inspector_name, inspector_title, inspector_phone, inspector_cell_phone, inspector_email, has_municipal_water, water_district_name, has_municipal_sewer, sewer_district_name'
      )
      .order('county')
      .order('town_name'),
    supabase
      .from('municipal_anomalies')
      .select('town_id, title, description, contact_name, contact_phone, applies_to_water, applies_to_sewer, alert_level'),
    supabase
      .from('nhdot_districts')
      .select('id, district_number, hq_city, phone, email'),
    supabase
      .from('town_contacts')
      .select('id, town_id, department, name, title, phone, cell_phone, email, sort_order')
      .order('department')
      .order('sort_order'),
  ]);

  if (townsError) console.error('[directory] towns error:', townsError.message);
  if (anomaliesError) console.error('[directory] anomalies error:', anomaliesError.message);
  if (districtsError) console.error('[directory] districts error:', districtsError.message);
  if (contactsError) console.error('[directory] contacts error:', contactsError.message);

  // Build lookup maps
  const districtMap = new Map((districts ?? []).map((d) => [d.id, d]));

  const anomaliesByTown = new Map<string, typeof anomalies>();
  for (const a of anomalies ?? []) {
    if (!anomaliesByTown.has(a.town_id)) anomaliesByTown.set(a.town_id, []);
    anomaliesByTown.get(a.town_id)!.push(a);
  }

  const contactsByTown = new Map<string, typeof contacts>();
  for (const c of contacts ?? []) {
    if (!contactsByTown.has(c.town_id)) contactsByTown.set(c.town_id, []);
    contactsByTown.get(c.town_id)!.push(c);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const combined: any[] = (towns ?? []).map((t) => ({
    ...t,
    nhdot_districts: t.nhdot_district_id ? districtMap.get(t.nhdot_district_id) ?? null : null,
    municipal_anomalies: anomaliesByTown.get(t.id) ?? [],
    contacts: contactsByTown.get(t.id) ?? [],
  }));

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-bold text-slate-900 text-sm">
            GS
          </div>
          <span className="font-bold text-lg tracking-tight">GraniteSpecs</span>
        </Link>
        <span className="text-slate-400 text-sm font-semibold">Town Directory</span>
      </header>

      <DirectoryClient towns={combined} />
    </main>
  );
}
