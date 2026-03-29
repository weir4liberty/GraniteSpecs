import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { SHORING_REQUIREMENTS } from '@/lib/constants';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const town = searchParams.get('town');
  const county = searchParams.get('county');
  const utilityType = searchParams.get('utility');
  const repairMethod = searchParams.get('method');
  const workLocation = searchParams.get('location');
  const depth = searchParams.get('depth') ?? 'under_4ft';

  if (!town || !county) {
    return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
  }

  const supabase = await createClient();

  // Fetch town data
  const { data: townData, error: townError } = await supabase
    .from('towns')
    .select('*')
    .eq('town_name', town)
    .eq('county', county)
    .single();

  // Surface the actual error for debugging
  if (townError || !townData) {
    console.error('[results] townError:', townError);
    console.error('[results] query was:', { town, county });
    return NextResponse.json({
      town: null,
      district: null,
      anomalies: [],
      repairPermission: null,
      shoringRequirements: SHORING_REQUIREMENTS[depth] ?? SHORING_REQUIREMENTS['under_4ft'],
      inspectionSteps: getDefaultInspectionSteps(workLocation ?? 'yard'),
      trenchSpecs: getDefaultTrenchSpecs(),
      notFound: true,
      _debug: { townError, town, county },
    });
  }

  // Fetch NHDOT district if applicable
  let district = null;
  if (townData.nhdot_district_id) {
    const { data } = await supabase
      .from('nhdot_districts')
      .select('*')
      .eq('id', townData.nhdot_district_id)
      .single();
    district = data;
  }

  // Fetch all anomalies for town
  const { data: allAnomalies } = await supabase
    .from('municipal_anomalies')
    .select('*')
    .eq('town_id', townData.id)
    .order('alert_level', { ascending: true });

  // Fetch repair method permission (sewer only)
  let repairPermission = null;
  if (utilityType === 'sewer' && repairMethod) {
    const { data } = await supabase
      .from('repair_method_permissions')
      .select('*')
      .eq('town_id', townData.id)
      .eq('repair_method', repairMethod)
      .single();
    repairPermission = data;
  }

  // Fetch paving subcontractors for this town
  const { data: pavingSubcontractors } = await supabase
    .from('paving_subcontractors')
    .select('*')
    .eq('town_id', townData.id)
    .order('company_name');

  // Fetch all permit costs for this town
  const { data: townPermits } = await supabase
    .from('town_permits')
    .select('*')
    .eq('town_id', townData.id)
    .order('sort_order');

  // Fetch additional named contacts for this town
  const { data: townContacts } = await supabase
    .from('town_contacts')
    .select('id, department, name, title, phone, cell_phone, email, sort_order')
    .eq('town_id', townData.id)
    .order('department')
    .order('sort_order');

  return NextResponse.json({
    town: townData,
    district,
    anomalies: allAnomalies ?? [],
    repairPermission,
    permits: townPermits ?? [],
    contacts: townContacts ?? [],
    pavingSubcontractors: pavingSubcontractors ?? [],
    shoringRequirements: SHORING_REQUIREMENTS[depth] ?? SHORING_REQUIREMENTS['under_4ft'],
    inspectionSteps: getInspectionSteps(workLocation ?? 'yard', townData),
    trenchSpecs: getTrenchSpecs(townData),
  });
}

function getDefaultInspectionSteps(workLocation: string): string[] {
  const steps = [
    'Submit permit application to municipal DPW 5–10 business days before work',
    'Call 811 (Dig Safe) at least 72 hours before breaking ground',
    'Notify DPW inspector 24 hours before starting excavation',
    'Inspector to observe and approve trench conditions before pipe is lowered',
    'Inspector to observe and approve bedding and initial backfill',
    'Pressure/leakage test witnessed by inspector (water/sewer)',
    'Final inspection of surface restoration',
  ];
  if (workLocation === 'roadway') {
    steps.splice(1, 0, 'Obtain road opening permit from DPW');
    steps.push('DPW final walk-through after permanent pavement restoration');
  }
  return steps;
}

function getInspectionSteps(workLocation: string, town: Record<string, unknown>): string[] {
  const steps = [
    `Submit permit application to ${town.town_name} DPW — contact ${town.dpw_name ?? 'DPW'} at ${town.dpw_phone ?? 'TBD'}`,
    'Call 811 (Dig Safe) at least 72 hours before breaking ground',
    `Notify inspector ${town.inspector_name ?? 'TBD'} at ${town.inspector_phone ?? 'TBD'} 24 hours before start`,
    'Inspector to observe trench conditions and approve bedding material before pipe placement',
    'Inspector to witness pressure/leakage test',
    'Notify inspector for final backfill approval before surface restoration',
    'Submit as-builts within 30 days of completion',
  ];
  if (workLocation === 'roadway') {
    steps.splice(1, 0, `Obtain road opening permit — fee: $${town.permit_road_opening_cost ?? 'TBD'}`);
    steps.push('DPW final acceptance of pavement restoration');
  }
  return steps;
}

function getDefaultTrenchSpecs(): string {
  return [
    'Minimum trench width: pipe OD + 12 inches each side',
    'Bedding: 6 inches of crushed stone (3/4" washed) below pipe',
    'Initial backfill: compactable granular material, free of rocks >3 inches',
    'Lifts: maximum 12-inch loose lift thickness',
    'Compaction: 95% Modified Proctor (roadway), 90% (yard)',
    'Imported borrow required where native material is unsuitable',
  ].join('\n');
}

function getTrenchSpecs(town: Record<string, unknown>): string {
  return [
    `Minimum trench width: pipe OD + 12 inches each side`,
    `Bedding: ${town.base_course_spec ?? '6 inches of 3/4" crushed stone below pipe'}`,
    `Initial backfill: compactable granular material, free of rocks >3 inches`,
    `Lifts: maximum 12-inch loose lift, compacted to 95% Modified Proctor in roadway`,
    `Compaction testing required: roadway areas at every 2-ft lift`,
    `Surface restoration: ${town.surface_course_spec ?? 'Match existing pavement section'}`,
    `Cutback: ${town.cutback_inches ?? 12} inches each side of trench`,
    town.saw_cut_required ? 'Saw cut required — no cold milling at trench edge' : 'Saw cut recommended at trench edges',
    town.infrared_required ? 'Infrared asphalt matching required for joints' : '',
  ].filter(Boolean).join('\n');
}
