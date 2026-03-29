'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReactToPrint } from 'react-to-print';
import { AnomalyBanner } from './AnomalyBanner';
import { MoratoriumCalculator } from './MoratoriumCalculator';
import { PrintReport } from './PrintReport';
import { createClient } from '@/lib/supabase/client';
import type { Town, NHDOTDistrict, MunicipalAnomaly, RepairMethodPermission, TownPermit } from '@/types';
import { SHORING_REQUIREMENTS, ASPHALT_CUT_SQFT } from '@/lib/constants';

interface Params {
  town: string;
  county: string;
  utility: string;
  method: string;
  location: string;
  roadType: string;
  workType: string;
  pipeSize: string;
  depth: string;
  excavation: string;
  neighborProperty: string;
  digSafe: string;
  indoorPlumbing: string;
  asphaltCut: string;
  pipeMaterial: string;
  asphaltRepair: string;
  fixtures: string;
  propertyType: string;
}

interface ResultsData {
  town: Town | null;
  district: NHDOTDistrict | null;
  anomalies: MunicipalAnomaly[];
  repairPermission: RepairMethodPermission | null;
  permits: TownPermit[];
  contacts: TownContact[];
  shoringRequirements: { label: string; detail: string; osha: string };
  inspectionSteps: string[];
  trenchSpecs: string;
  notFound?: boolean;
}

interface Props {
  params: Params;
  data: ResultsData;
}

const UTILITY_LABELS: Record<string, string> = {
  water: 'Water Line', sewer: 'Sewer Line', storm: 'Storm Drain', lateral: 'Service Lateral',
};
const METHOD_LABELS: Record<string, string> = {
  cipp: 'Trenchless Liner (CIPP)', pipe_burst: 'Pipe Burst',
  open_cut: 'Full Open Cut Replacement', point_repair: 'Point Repair',
};
const LOCATION_LABELS: Record<string, string> = { yard: 'In the Yard / Easement', roadway: 'In the Roadway', inside_home: 'Inside the Home' };
const ROAD_LABELS: Record<string, string> = {
  residential: 'Residential Street', collector: 'Collector / Main Road', state_highway: 'State Highway',
};
const WORK_LABELS: Record<string, string> = {
  new_install: 'New Installation', replace: 'Replace Existing Line',
  emergency: 'Emergency Repair', service_tiein: 'Service Tie-In',
};
const PIPE_LABELS: Record<string, string> = {
  '4in': '4 Inch', '6in': '6 Inch', '8in': '8 Inch', '10in': '10 Inch', '12in_plus': '12 Inch or Larger',
};
const DEPTH_LABELS: Record<string, string> = {
  under_4ft: 'Under 4 Feet', '4_to_6ft': '4 to 6 Feet',
  '6_to_8ft': '6 to 8 Feet', '8ft_plus': '8 Feet or Deeper',
};
const MATERIAL_LABELS: Record<string, string> = {
  unknown: 'Unknown', copper: 'Copper', pex: 'PEX', galvanized_steel: 'Galvanized Steel',
  cpvc: 'CPVC', lead: 'Lead', polyethylene: 'Polyethylene (PE)',
  pvc: 'PVC', clay: 'Vitrified Clay', orangeburg: 'Orangeburg / Bermaco',
  asbestos_cement: 'Asbestos Cement (AC)', cast_iron: 'Cast Iron', concrete: 'Concrete / RCP', hdpe: 'HDPE',
};
const PIPE_SIZE_LABELS: Record<string, string> = {
  '4in': '4"', '6in': '6"', '8in': '8"', '10in': '10"', '12in_plus': '12"+',
  '0.5in': '1/2"', '0.75in': '3/4"', '1in': '1"', '1.25in': '1-1/4"',
  '1.5in': '1-1/2"', '2in': '2"', '2in_plus': '2"+',
};

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h3 className="font-bold text-slate-100">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function Row({ label, value, accent, href }: { label: string; value: string | null | undefined; accent?: boolean; href?: string }) {
  return (
    <div className="flex justify-between items-start gap-3 py-2 border-b border-slate-800 last:border-0">
      <span className="text-slate-400 text-sm shrink-0">{label}</span>
      {href && value ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-right text-amber-400 hover:text-amber-300 underline underline-offset-2 break-all">
          {value}
        </a>
      ) : (
        <span className={`text-sm font-semibold text-right ${accent ? 'text-amber-400' : 'text-slate-100'}`}>
          {value || '—'}
        </span>
      )}
    </div>
  );
}

export function ResultsPage({ params, data }: Props) {
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const printReportRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handlePrint = useReactToPrint({ contentRef: printReportRef });

  const town = data.town;
  const district = data.district;
  const isStateHighway = params.roadType === 'state_highway';
  const isRoadway = params.location === 'roadway';
  const noExcavation = params.excavation === 'false';
  const shoring = data.shoringRequirements ?? SHORING_REQUIREMENTS[params.depth] ?? SHORING_REQUIREMENTS['under_4ft'];
  const plumbingAffected = params.indoorPlumbing && params.indoorPlumbing !== 'not_affected';
  const asphaltCutData = params.asphaltCut && params.asphaltCut !== 'none' ? ASPHALT_CUT_SQFT[params.asphaltCut] : null;
  const isCommercial = params.propertyType === 'commercial';
  const visibleAnomalies = data.anomalies.filter(a =>
    a.anomaly_type?.toLowerCase() !== 'commercial_requirement' || isCommercial
  );
  // Filter anomalies by work location relevance
  const locationFilteredAnomalies = visibleAnomalies.filter(a => {
    if (isRoadway) return a.applies_to_roadway !== false;
    if (params.location === 'yard') return a.applies_to_yard !== false;
    return true;
  });
  const moratoriumAnomalies = locationFilteredAnomalies.filter(a => a.anomaly_type?.toLowerCase().includes('moratorium'));
  const nightWorkAnomalies = locationFilteredAnomalies.filter(a => a.anomaly_type?.toLowerCase().includes('night work'));
  const mainAnomalies = locationFilteredAnomalies.filter(a =>
    !a.anomaly_type?.toLowerCase().includes('moratorium') &&
    !a.anomaly_type?.toLowerCase().includes('night work')
  );
  const selfPerformAsphalt = params.asphaltRepair === 'self_perform' || (isRoadway && !params.asphaltRepair);
  const subcontractAsphalt = params.asphaltRepair === 'subcontract';
  const isDeepExcavation = params.depth === '6_to_8ft' || params.depth === '8ft_plus';
  const isPlymouthRoadway = params.town === 'Plymouth' && isRoadway;
  const stdOpening = isDeepExcavation
    ? { width: 8, length: 10, sqft: 80, label: '8 ft × 10 ft (80 sq ft)' }
    : { width: 6, length: 8, sqft: 48, label: '6 ft × 8 ft (48 sq ft)' };
  const BASE_COST_LOW = 3, BASE_COST_HIGH = 5;
  const SURF_COST_LOW = 5, SURF_COST_HIGH = 9;

  // Check for road-level moratorium (use town-level data as fallback)
  const moratoriumActive = false; // Would come from roads table query
  const moratoriumFee = 15.00; // Default — would come from roads table

  async function saveToHistory() {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/auth/login'); return; }
    await supabase.from('job_history').insert({
      user_id: user.id,
      town_name: params.town,
      county: params.county,
      utility_type: params.utility,
      repair_method: params.method,
      work_location: params.location,
      road_type: params.roadType,
      work_type: params.workType,
      pipe_size: params.pipeSize,
      depth: params.depth,
    });
    setSaving(false);
    setSaved(true);
  }

  function handleShare() {
    const text = `GraniteSpecs Results — ${params.town}, NH\nUtility: ${UTILITY_LABELS[params.utility]}\nPermit: $${town?.permit_road_opening_cost ?? 'TBD'}\nDPW: ${town?.dpw_phone ?? 'TBD'}`;
    if (navigator.share) {
      navigator.share({ title: 'GraniteSpecs Job Results', text });
    } else {
      const mailto = `mailto:?subject=GraniteSpecs — ${params.town} Job Results&body=${encodeURIComponent(text)}`;
      window.location.href = mailto;
    }
  }

  return (
    <div className="min-h-screen bg-[#080f1e]">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between no-print">
        <button
          onClick={() => router.push('/wizard')}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-100 transition-colors"
        >
          ← Back to Wizard
        </button>
        <div className="flex items-center gap-3">
          <a href="/">
            <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
          </a>
        </div>
      </header>

      <div ref={printRef} className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* Print-only header */}
        <div className="hidden print:block mb-6 pb-4 border-b-2 border-gray-300">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-bold text-slate-900 text-sm shrink-0">GS</div>
            <span className="font-bold text-lg">GraniteSpecs</span>
          </div>
          <h1 className="text-2xl font-black mt-2">{params.town}, NH — Job Specification Report</h1>
          <p className="text-sm text-gray-500">{params.county} County · Generated {new Date().toLocaleDateString()}</p>
        </div>

        {/* Job Summary Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h1 className="text-2xl font-black">{params.town}, NH</h1>
              <p className="text-slate-400 text-sm">{params.county} County</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Generated</span>
              <p className="text-sm text-slate-300">{new Date().toLocaleDateString()}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-slate-800 rounded-lg px-3 py-2">
              <span className="text-slate-500 text-xs">Utility</span>
              <p className="font-semibold">{UTILITY_LABELS[params.utility] || params.utility}</p>
            </div>
            <div className="bg-slate-800 rounded-lg px-3 py-2">
              <span className="text-slate-500 text-xs">Location</span>
              <p className="font-semibold">{LOCATION_LABELS[params.location] || params.location}</p>
            </div>
            {params.propertyType && (
              <div className="bg-slate-800 rounded-lg px-3 py-2">
                <span className="text-slate-500 text-xs">Property Type</span>
                <p className="font-semibold capitalize">{params.propertyType}</p>
              </div>
            )}
            {params.method && (
              <div className="bg-slate-800 rounded-lg px-3 py-2">
                <span className="text-slate-500 text-xs">Method</span>
                <p className="font-semibold">{METHOD_LABELS[params.method] || params.method}</p>
              </div>
            )}
            {params.roadType && (
              <div className="bg-slate-800 rounded-lg px-3 py-2">
                <span className="text-slate-500 text-xs">Road Type</span>
                <p className="font-semibold">{ROAD_LABELS[params.roadType] || params.roadType}</p>
              </div>
            )}
            <div className="bg-slate-800 rounded-lg px-3 py-2">
              <span className="text-slate-500 text-xs">Pipe Size</span>
              <p className="font-semibold">{PIPE_SIZE_LABELS[params.pipeSize] || PIPE_LABELS[params.pipeSize] || params.pipeSize}</p>
            </div>
            {params.pipeMaterial && (
              <div className="bg-slate-800 rounded-lg px-3 py-2">
                <span className="text-slate-500 text-xs">Pipe Material</span>
                <p className="font-semibold">{MATERIAL_LABELS[params.pipeMaterial] || params.pipeMaterial}</p>
              </div>
            )}
            <div className="bg-slate-800 rounded-lg px-3 py-2">
              <span className="text-slate-500 text-xs">Depth</span>
              <p className="font-semibold">{DEPTH_LABELS[params.depth] || params.depth}</p>
            </div>
          </div>

          {data.notFound && (
            <div className="mt-4 bg-orange-900/40 border border-orange-700 rounded-xl p-3">
              <p className="text-orange-300 text-sm">
                Full spec data not yet available for {params.town}. Showing general NH requirements.
                Contact your local DPW for town-specific specs.
              </p>
            </div>
          )}
        </div>

        {/* Material hazard warnings */}
        {params.pipeMaterial === 'asbestos_cement' && (
          <div className="bg-red-950/60 border-2 border-red-500 rounded-2xl p-4">
            <p className="font-bold text-red-300 mb-1">⚠ Asbestos Cement Pipe — Special Handling Required</p>
            <p className="text-red-200/80 text-sm leading-relaxed">
              AC/Transite pipe requires licensed asbestos abatement contractor involvement, proper PPE, and
              certified disposal. Notify the local DPW and verify state and local abatement requirements
              before any cutting, breaking, or removal of the existing pipe.
            </p>
          </div>
        )}
        {params.pipeMaterial === 'lead' && (
          <div className="bg-red-950/60 border-2 border-red-500 rounded-2xl p-4">
            <p className="font-bold text-red-300 mb-1">⚠ Lead Service Line — Regulatory Requirements May Apply</p>
            <p className="text-red-200/80 text-sm leading-relaxed">
              Lead service lines may be subject to mandatory replacement under EPA Lead and Copper Rule
              revisions. Verify with the local water utility whether full lead service line replacement
              is required before partial repair or reconnection.
            </p>
          </div>
        )}

        {/* Municipal Anomalies — shown first */}
        {mainAnomalies.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
              Municipal Alerts
            </h2>
            <AnomalyBanner anomalies={mainAnomalies} />
          </div>
        )}

        {/* Moratorium warning */}
        {moratoriumActive && (
          <MoratoriumCalculator
            feePerSqft={moratoriumFee}
            expiryDate={null}
            townName={params.town}
          />
        )}

        {/* Road Jurisdiction */}
        {isRoadway && (
          <Section title="Road Jurisdiction" icon="🛣️">
            <Row
              label="Jurisdiction"
              value={isStateHighway ? 'NHDOT State Highway' : `${params.town} DPW`}
              accent
            />
            {isStateHighway && district && (
              <>
                <Row label="NHDOT District" value={`District ${district.district_number} — ${district.hq_city}`} />
                <Row label="Office Address" value={district.office_address} />
                <Row label="Phone" value={district.phone} />
                <Row label="Email" value={district.email} />
                <div className="mt-3 bg-orange-900/30 border border-orange-700/50 rounded-xl p-3">
                  <p className="text-orange-300 text-sm">
                    State Highway Utility Permit required from NHDOT in addition to local permit.
                    Submit via NHDOT Utility Application — allow 10–20 business days.
                  </p>
                </div>
              </>
            )}
            {!isStateHighway && (
              <Row label="Road Managed By" value={`${params.town} Department of Public Works`} />
            )}
          </Section>
        )}

        {/* Municipal Utility Availability */}
        {town && (
          <Section title="Municipal Utility Availability" icon="🔧">
            <Row
              label="Municipal Water Available"
              value={town.has_municipal_water || town.water_district_name ? `Yes — ${town.water_district_name ?? params.town + ' Water Dept'}` : 'No municipal water on this road'}
            />
            <Row
              label="Municipal Sewer Available"
              value={town.has_municipal_sewer || town.sewer_district_name ? `Yes — ${town.sewer_district_name ?? params.town + ' Sewer Dept'}` : 'No municipal sewer on this road'}
            />
            <Row
              label="Town Owns ROW Utilities"
              value={town.owns_row_utilities ? 'Yes — coordinate with DPW before digging' : 'No'}
            />
          </Section>
        )}

        {/* Permit Costs */}
        <Section title="Permit Fees" icon="📋">
          {town ? (
            <>
              {/* town_permits table rows */}
              {noExcavation && params.method !== 'pipe_burst' && (
                <div className="mb-3 text-xs bg-blue-900/30 border border-blue-700/50 rounded-lg px-3 py-2 text-blue-300">
                  No outdoor excavation — excavation and road opening fees do not apply to this scope.
                </div>
              )}
              {(data.permits ?? []).length > 0 ? (
                (data.permits ?? [])
                  .filter((p) => {
                    const t = p.permit_type.toLowerCase();
                    // Pipe burst always requires excavation — treat as excavation job regardless of params
                    const effectivelyExcavating = !noExcavation || params.method === 'pipe_burst';

                    // Road opening: only when in a roadway and excavating
                    const isRoadOpening =
                      t.includes('road open') || t.includes('street open') ||
                      t.includes('asphalt open') || t.includes('pavement open') ||
                      t.includes('opening permit') || t.includes('cut permit') ||
                      t.includes('right of way') || t.includes('row permit') ||
                      t.includes('highway permit') || t.includes('road permit');
                    if (isRoadOpening) return isRoadway && effectivelyExcavating;

                    // Plumbing / building only when indoor plumbing affected
                    const isPlumbing =
                      t.includes('plumb') || t.includes('mechanical permit') ||
                      t.includes('building permit');
                    if (isPlumbing) return !!plumbingAffected;

                    // Pure water permit (no sewer/excavation crossover) — only for water jobs
                    const isWaterOnly =
                      t.includes('water') && !t.includes('sewer') &&
                      !t.includes('excavat') && !t.includes('trench') && !t.includes('utility');
                    if (isWaterOnly) return params.utility === 'water';

                    // Pure sewer permit (no water/excavation crossover) — only for sewer jobs
                    const isSewerOnly =
                      (t.includes('sewer') || t.includes('liner') || t.includes('cipp') || t.includes('pipe burst') || t.includes('lateral')) &&
                      !t.includes('water') && !t.includes('excavat') && !t.includes('trench');
                    if (isSewerOnly) return params.utility === 'sewer';

                    // Pure storm permit — only for storm jobs
                    const isStormOnly = (t.includes('storm') || t.includes('stormwater')) && !t.includes('sewer') && !t.includes('water dept');
                    if (isStormOnly) return params.utility === 'storm';

                    // Everything else (excavation, utility, general permits, mixed) — show
                    return true;
                  })
                  .map((p) => (
                  <div key={p.id}>
                    <Row
                      label={p.permit_type}
                      value={
                        p.cost != null
                          ? `$${Number(p.cost).toFixed(2)}${p.cost_unit && p.cost_unit !== 'flat' ? ` / ${p.cost_unit.replace('_', ' ')}` : ''}`
                          : 'Contact DPW'
                      }
                      accent={p.cost != null}
                    />
                    {p.notes && (
                      <p className="text-slate-500 text-xs mt-0.5 mb-2 pl-1">{p.notes}</p>
                    )}
                  </div>
                ))
              ) : (
                /* Legacy fallback for towns not yet using town_permits */
                <>
                  {!noExcavation && town.permit_excavation_cost != null && (
                    <Row label="Excavation Permit" value={`$${town.permit_excavation_cost.toFixed(2)}`} accent />
                  )}
                  {!noExcavation && isRoadway && town.permit_road_opening_cost != null && town.permit_road_opening_cost !== town.permit_excavation_cost && (
                    <Row label="Road Opening Permit" value={`$${town.permit_road_opening_cost.toFixed(2)}`} accent />
                  )}
                  {params.utility === 'sewer' && town.permit_sewer_cost != null && (
                    <Row label="Sewer Connection Permit" value={`$${town.permit_sewer_cost.toFixed(2)}`} accent />
                  )}
                </>
              )}
              {town.permit_online_url && (
                <a
                  href={town.permit_online_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 mt-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-sm px-4 py-3 rounded-xl transition-colors"
                >
                  Apply for Permit Online →
                </a>
              )}
              <div className="mt-3 text-xs text-slate-500">
                {town.last_verified_date && (
                  <span>Verified {new Date(town.last_verified_date).toLocaleDateString()}
                    {town.verified_by ? ` by ${town.verified_by}` : ''}.
                  </span>
                )}
                {' '}Always confirm current fees with DPW before submitting your bid.
              </div>
            </>
          ) : (
            <p className="text-slate-400 text-sm">Contact {params.town} DPW for current permit fees.</p>
          )}
        </Section>

        {/* Repair Method Permission (sewer) */}
        {params.utility === 'sewer' && params.method && (
          <Section title="Repair Method Authorization" icon="✅">
            {data.repairPermission ? (
              <>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold mb-3 ${
                  data.repairPermission.permission_status === 'allowed' ? 'bg-green-600 text-white' :
                  data.repairPermission.permission_status === 'conditional' ? 'bg-orange-500 text-white' :
                  'bg-red-600 text-white'
                }`}>
                  {data.repairPermission.permission_status === 'allowed' ? '✓ Allowed' :
                   data.repairPermission.permission_status === 'conditional' ? '⚠ Conditional Approval' :
                   '✗ Not Permitted'}
                </div>
                {data.repairPermission.denial_reason && (
                  <p className="text-red-300 text-sm mb-2">{data.repairPermission.denial_reason}</p>
                )}
                {data.repairPermission.conditions && (
                  <p className="text-orange-300 text-sm mb-2">Conditions: {data.repairPermission.conditions}</p>
                )}
                {data.repairPermission.required_standards && (
                  <Row label="Required Standard" value={data.repairPermission.required_standards} />
                )}
                {data.repairPermission.pre_approval_required && (
                  <div className="mt-2 bg-orange-900/30 border border-orange-700 rounded-xl p-3">
                    <p className="text-orange-300 text-sm">
                      Pre-approval required — allow {data.repairPermission.pre_approval_days ?? 10} business days.
                      {data.repairPermission.method_approval_fee != null &&
                        ` Pre-approval fee: $${data.repairPermission.method_approval_fee.toFixed(2)}`}
                    </p>
                  </div>
                )}
                {data.repairPermission.cctv_required_before && (
                  <Row label="CCTV Inspection Before" value="Required" />
                )}
                {data.repairPermission.cctv_required_after && (
                  <Row label="CCTV Inspection After" value="Required" />
                )}
              </>
            ) : (
              <p className="text-slate-400 text-sm">
                Contact {params.town} DPW to confirm approval for {METHOD_LABELS[params.method] ?? params.method}.
              </p>
            )}
            {params.method === 'pipe_burst' && (
              <div className="mt-4 bg-blue-900/30 border border-blue-700/60 rounded-xl p-4">
                <p className="text-blue-300 font-bold text-sm mb-2">⚠ Utility Conflict — Contractor Due Diligence</p>
                <p className="text-blue-200/80 text-sm leading-relaxed">
                  If the sewer pipeline is believed to cross or run parallel to any other underground utility,
                  it is the <strong className="text-blue-200">contractor's responsibility</strong> to confirm
                  the depths and directionality of all adjacent utilities prior to pipe bursting. The expansion
                  head can displace, crack, or shear crossing utilities if clearance is insufficient.
                </p>
                <ul className="mt-3 space-y-1.5">
                  {[
                    'Review all available utility as-built records before mobilizing',
                    'Pothole (hand dig or vacuum excavate) any suspected utility crossings to confirm depth',
                    'Pre-burst CCTV to identify pipe condition and locate visible utility crossings inside the pipe',
                    'Coordinate with utility owners if any conflict is identified — do not proceed without clearance',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-blue-200/70">
                      <span className="shrink-0 text-blue-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* Asphalt Cutback & Restoration */}
        {!noExcavation && isRoadway && town && (
          <Section title="Pavement Restoration Requirements" icon="🏗️">
            <Row label="Cutback Each Side" value={`${town.cutback_inches ?? 12} inches`} />
            <Row label="Saw Cut Required" value={town.saw_cut_required ? 'Yes — full-depth saw cut required at trench edges' : 'Recommended'} />
            <Row label="Infrared Matching" value={town.infrared_required ? 'Required' : 'Not Required'} />
            <Row label="Base Course" value={town.base_course_spec} />
            <Row label="Surface Course" value={town.surface_course_spec} />
            <Row label="Temporary Patch Max" value={town.temp_patch_max_days ? `${town.temp_patch_max_days} days` : 'Contact DPW'} />
            <Row label="Town Does Final Paving" value={town.town_does_final_paving ? 'Yes — contractor pays DPW rate' : 'No — contractor responsibility'} />
            {town.asphalt_cost_low != null && town.asphalt_cost_high != null && (
              <div className="mt-3 bg-slate-800 rounded-xl p-3">
                <p className="text-slate-400 text-xs">Estimated Restoration Cost</p>
                <p className="text-amber-400 font-bold text-lg">
                  ${town.asphalt_cost_low.toLocaleString()} – ${town.asphalt_cost_high.toLocaleString()}
                </p>
                <p className="text-slate-500 text-xs">Per linear foot, includes base + surface course</p>
              </div>
            )}
          </Section>
        )}

        {/* Asphalt Restoration Cost Estimate — self-perform */}
        {!noExcavation && isRoadway && selfPerformAsphalt && (
          <Section title="Asphalt Restoration Cost Estimate" icon="💰">

            {/* Plymouth full-width disclosure */}
            {isPlymouthRoadway && (
              <div className="mb-4 bg-orange-950/60 border-2 border-orange-500 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl shrink-0">⚠️</span>
                  <div>
                    <p className="text-orange-300 font-bold text-sm mb-1">Plymouth — Full-Width Roadway Restoration Required</p>
                    <p className="text-orange-200/80 text-sm leading-relaxed">
                      Per Plymouth Highway Supervisor: regardless of trench or pit size, all pavement restoration must extend the <strong className="text-orange-200">full width of the traveled way</strong>. The largest repair estimate below is your minimum cost basis for bidding — do not use the shallow or standard opening figures.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <Row label={'Base Course (4" compacted crusher run)'} value={`$${BASE_COST_LOW}–$${BASE_COST_HIGH} / sq ft`} />
            <Row label={'Surface Course (2" Type B asphalt)'} value={`$${SURF_COST_LOW}–$${SURF_COST_HIGH} / sq ft`} />
            <Row label="Total Rate" value={`$${BASE_COST_LOW + SURF_COST_LOW}–$${BASE_COST_HIGH + SURF_COST_HIGH} / sq ft`} accent />

            {asphaltCutData ? (
              /* User selected a specific opening size — show only that */
              <div className="mt-4 bg-amber-900/30 border border-amber-600 rounded-xl p-4">
                <p className="text-amber-400/70 text-xs mb-1">Your Selected Opening — {asphaltCutData.label}</p>
                <p className="text-amber-300 font-black text-2xl">
                  ${(asphaltCutData.low * (BASE_COST_LOW + SURF_COST_LOW)).toLocaleString()}–${(asphaltCutData.high * (BASE_COST_HIGH + SURF_COST_HIGH)).toLocaleString()}
                </p>
                <p className="text-amber-500/60 text-xs mt-0.5">materials only</p>
              </div>
            ) : (
              /* No size selected — show the standard depth-based grid */
              <>
                {!isPlymouthRoadway && (
                  <div className="bg-slate-800 rounded-xl p-4 mb-4 mt-4">
                    <p className="text-slate-400 text-xs mb-1">
                      Typical Opening for {isDeepExcavation ? '5 ft or Deeper' : 'Under 5 ft'} Excavation
                    </p>
                    <p className="text-slate-100 font-bold text-lg">{stdOpening.label}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {isDeepExcavation
                        ? 'Standard 8×10 ft opening assumed for deep sewer work — wider trench required for equipment and shoring'
                        : 'Standard 6×8 ft opening assumed for shallow work — adjust for actual field conditions'}
                    </p>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    { label: 'Shallow (6×8 ft / 48 sq ft)', sqft: 48 },
                    { label: 'Deep (8×10 ft / 80 sq ft)', sqft: 80 },
                    { label: 'Large (150–350+ sq ft)', sqft: 250 },
                  ].map(({ label, sqft }) => {
                    const isHighlighted = isPlymouthRoadway ? sqft === 250 : sqft === stdOpening.sqft;
                    return (
                      <div key={sqft} className={`rounded-xl p-3 border ${isHighlighted ? 'bg-amber-900/30 border-amber-600' : 'bg-slate-800 border-slate-700'}`}>
                        <p className={`text-xs mb-1 ${isHighlighted ? 'text-amber-400/70' : 'text-slate-500'}`}>
                          {label}{isPlymouthRoadway && sqft === 250 ? ' ← Plymouth minimum' : ''}
                        </p>
                        <p className={`font-black text-lg ${isHighlighted ? 'text-amber-300' : 'text-slate-300'}`}>
                          ${(sqft * (BASE_COST_LOW + SURF_COST_LOW)).toLocaleString()}–${(sqft * (BASE_COST_HIGH + SURF_COST_HIGH)).toLocaleString()}
                        </p>
                        <p className={`text-xs mt-0.5 ${isHighlighted ? 'text-amber-500/60' : 'text-slate-600'}`}>materials only</p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {town?.asphalt_cost_low != null && (
              <div className="mt-3 bg-slate-800 rounded-xl p-3">
                <p className="text-slate-400 text-xs">{params.town} Municipal Rate (per linear foot)</p>
                <p className="text-slate-200 font-bold">${town.asphalt_cost_low.toLocaleString()} – ${town.asphalt_cost_high?.toLocaleString()}</p>
              </div>
            )}
            <p className="text-slate-500 text-xs mt-3">
              Material cost estimates only — does not include labor, equipment, saw cutting, haul-off, or traffic control.
              Confirm specs and rates with {params.town || 'local'} DPW before bidding.
            </p>
          </Section>
        )}

        {/* Paving Subcontractor List — when not self-performing */}
        {isRoadway && subcontractAsphalt && (
          <Section title="Paving Subcontractors — Get Quotes" icon="🤝">
            <p className="text-slate-400 text-sm mb-4">
              Your results don&apos;t include asphalt cost estimates since you indicated paving will be subcontracted.
              Contact local paving contractors for quotes on the restoration scope.
            </p>
            {(data as { pavingSubcontractors?: { id: string; company_name: string; contact_name?: string; phone?: string; email?: string; notes?: string }[] }).pavingSubcontractors?.length ? (
              <div className="space-y-3">
                {(data as { pavingSubcontractors: { id: string; company_name: string; contact_name?: string; phone?: string; email?: string; notes?: string }[] }).pavingSubcontractors.map((c) => (
                  <div key={c.id} className="bg-slate-800 rounded-xl p-4">
                    <p className="font-bold text-slate-100">{c.company_name}</p>
                    {c.contact_name && <p className="text-slate-400 text-sm">{c.contact_name}</p>}
                    {c.phone && <p className="text-amber-400 text-sm font-semibold">{c.phone}</p>}
                    {c.email && <p className="text-slate-400 text-sm">{c.email}</p>}
                    {c.notes && <p className="text-slate-500 text-xs mt-1">{c.notes}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">
                  No paving subcontractors on file for {params.town || 'this municipality'} yet.
                  Contact {params.town || 'local'} DPW for a list of approved paving contractors,
                  or search for licensed NH paving contractors in your area.
                </p>
              </div>
            )}
          </Section>
        )}

        {/* Plumbing Permit */}
        {plumbingAffected && (() => {
          const FIXTURE_LABELS: Record<string, string> = {
            toilet: 'Toilet / Water Closet', sink: 'Sink / Lavatory', tub_shower: 'Tub / Shower',
            floor_drain: 'Floor Drain', water_heater: 'Water Heater', dishwasher: 'Dishwasher',
            laundry: 'Washer / Laundry Hookup', hose_bib: 'Hose Bib / Sillcock',
            utility_sink: 'Utility / Mop Sink', urinal: 'Urinal',
          };
          let fixtureMap: Record<string, number> = {};
          try { if (params.fixtures) fixtureMap = JSON.parse(params.fixtures); } catch { /* skip */ }
          const totalFixtures = Object.values(fixtureMap).reduce((s, n) => s + n, 0);
          const plumbingPermitFromDB = data.permits?.find(p => p.permit_type.toLowerCase().includes('plumbing'));
          const estLow = plumbingPermitFromDB ? plumbingPermitFromDB.cost : (totalFixtures > 0 ? 150 + totalFixtures * 20 : 75);
          const estHigh = plumbingPermitFromDB ? plumbingPermitFromDB.cost : (totalFixtures > 0 ? 250 + totalFixtures * 30 : 300);

          return (
            <Section title="Plumbing Permit Requirements" icon="🔧">
              <div className="bg-amber-950/60 border border-amber-700/50 rounded-xl p-4 mb-4">
                <p className="text-amber-300 font-bold text-sm mb-1">Building Department Permit Required</p>
                <p className="text-amber-200/80 text-sm leading-relaxed">
                  Interior plumbing work requires a <strong className="text-amber-200">Plumbing Permit</strong> issued
                  by {params.town ? `the ${params.town}` : 'the local'} Building Department — separate from any excavation or
                  road opening permit issued by the DPW.
                </p>
                <p className="text-amber-300/70 text-xs mt-2 font-semibold">
                  ⚖️ All plumbing work must be performed by a licensed Master Plumber (or journeyman under one). RSA 329-A.
                </p>
              </div>

              {/* Fixture breakdown + cost estimate */}
              {totalFixtures > 0 ? (
                <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Fixture Breakdown</p>
                  <div className="space-y-1 mb-3">
                    {Object.entries(fixtureMap).map(([key, count]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-slate-300">{FIXTURE_LABELS[key] ?? key}</span>
                        <span className="text-slate-400">× {count}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm font-bold border-t border-slate-700 pt-2 mt-2">
                      <span className="text-slate-200">Total Fixtures</span>
                      <span className="text-amber-400">{totalFixtures}</span>
                    </div>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 flex justify-between items-center">
                    <span className="text-xs text-slate-400">{plumbingPermitFromDB ? 'Permit Fee' : 'Estimated Permit Fee'}</span>
                    <span className="text-amber-300 font-bold text-base">
                      {plumbingPermitFromDB ? `$${plumbingPermitFromDB.cost.toFixed(2)}` : `$${estLow}–$${estHigh}`}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs mt-2">
                    {plumbingPermitFromDB
                      ? `Fee per ${params.town} Building Department fee schedule.`
                      : `Based on typical NH base fee ($150–$250) + $20–$30 per fixture. Confirm with ${params.town || 'local'} Building Dept.`}
                  </p>
                </div>
              ) : (
                <div className="bg-slate-800 rounded-xl p-3 mb-4">
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide mb-1">Typical NH Plumbing Permit Fees</p>
                  <p className="text-slate-300 text-sm">$75–$300 base + $20–$30 per fixture</p>
                  <p className="text-slate-500 text-xs mt-1">Contact {params.town || 'local'} Building Dept. for exact schedule.</p>
                </div>
              )}

              <Row label="Permit Authority" value={`${params.town || 'Local'} Building Department`} />
              <Row label="Licensed Plumber Required" value="Yes — Licensed Master Plumber (RSA 329-A)" />
              <Row label="Rough-In Inspection" value="Required before closing walls or covering any new/modified pipe" />
              <Row label="Final Inspection" value="Required upon completion — fixtures, connections, and venting" />

              {params.indoorPlumbing === 'emergency_repair' && (
                <div className="mt-3 bg-orange-900/40 border border-orange-600 rounded-xl p-3">
                  <p className="text-orange-300 text-sm">
                    <strong>Emergency:</strong> Work may begin immediately to stop active damage, but permit
                    must be applied for the next business day. Document the emergency with photos and timestamps.
                  </p>
                </div>
              )}
            </Section>
          );
        })()}

        {/* Traffic Control */}
        {isRoadway && (
          <Section title="Traffic Control & Police Detail" icon="🚦">
            <div className="bg-orange-900/30 border border-orange-700/60 rounded-xl p-4 mb-4">
              <p className="text-orange-300 font-bold text-sm mb-1">Police Detail Required</p>
              <p className="text-orange-200/80 text-sm leading-relaxed">
                Any excavation or lane restriction in a public roadway in NH requires a{' '}
                <strong className="text-orange-200">certified police officer traffic detail</strong> — flaggers alone are
                not sufficient in most municipalities. The detail must be arranged directly with the local
                police department before work begins.
              </p>
            </div>
            {town ? (
              <>
                <Row label="Detail Required" value={town.traffic_detail_required ? 'Yes — confirmed by town' : 'Yes — standard NH requirement applies'} />
                <Row label="Minimum Officers" value={`${town.traffic_min_officers ?? 1} officer(s) minimum`} />
                <Row
                  label="Lane Rules"
                  value={isStateHighway
                    ? 'NHDOT Standard — one lane each direction or lane closure permit required'
                    : `${params.town} DPW standard — confirm flagging plan with DPW`}
                />
              </>
            ) : (
              <Row label="Lane Rules" value={isStateHighway ? 'NHDOT Standard — contact district office' : `Contact ${params.town} Police Dept and DPW`} />
            )}
            <div className="mt-3 bg-slate-800 rounded-xl p-3 space-y-1">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Typical Police Detail Costs</p>
              <p className="text-slate-300 text-sm">$65–$110 per officer per hour (paid directly to the officer/detail office)</p>
              <p className="text-slate-500 text-xs">Contact {params.town || 'your local'} Police Department to schedule — minimum 48–72 hours notice recommended.</p>
            </div>
          </Section>
        )}

        {/* Trench & Backfill Specs */}
        {!noExcavation && <Section title="Trench & Backfill Specifications" icon="⛏️">
          <div className="space-y-1.5">
            {data.trenchSpecs.split('\n').map((line, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <span className="text-amber-500 shrink-0 mt-0.5">•</span>
                <span className="text-slate-300">{line}</span>
              </div>
            ))}
          </div>
        </Section>}

        {/* Shoring */}
        {!noExcavation && <Section title="Shoring Requirements" icon="🏗️">
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold mb-3 ${
            params.depth === 'under_4ft' ? 'bg-green-700 text-white' :
            params.depth === '8ft_plus' ? 'bg-red-700 text-white' : 'bg-orange-600 text-white'
          }`}>
            {shoring.label}
          </div>
          <p className="text-slate-300 text-sm mb-2">{shoring.detail}</p>
          <p className="text-slate-500 text-xs font-mono">{shoring.osha}</p>
        </Section>}

        {/* Inspection Steps */}
        <Section title="Inspection Process" icon="🔍">
          <ol className="space-y-3">
            {(noExcavation
              ? data.inspectionSteps.filter(s =>
                  !s.toLowerCase().includes('trench') &&
                  !s.toLowerCase().includes('bedding') &&
                  !s.toLowerCase().includes('backfill') &&
                  !s.toLowerCase().includes('pressure') &&
                  !s.toLowerCase().includes('leakage') &&
                  !s.toLowerCase().includes('as-built')
                )
              : data.inspectionSteps
            ).map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="shrink-0 w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-400 text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-slate-300 mt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </Section>

        {/* DPW Contact */}
        <Section title="DPW Contact" icon="📞">
          {town ? (
            <>
              <Row label="Name" value={town.dpw_name} />
              <Row label="Telephone" value={town.dpw_phone} accent />
              {town.dpw_direct_phone && <Row label="Direct" value={town.dpw_direct_phone} accent />}
              {town.dpw_cell_phone && <Row label="Cell" value={town.dpw_cell_phone} accent />}
              <Row label="Email" value={town.dpw_email} />
              {town.dpw_website && <Row label="Website" value={town.dpw_website} href={town.dpw_website} />}
            </>
          ) : (
            <p className="text-slate-400 text-sm">Search "{params.town} NH DPW" for contact information.</p>
          )}
        </Section>

        {/* Inspector Contact */}
        {town?.inspector_name && (
          <Section title="Inspector Contact" icon="👷">
            <Row label="Name" value={town.inspector_name} />
            <Row label="Phone" value={town.inspector_phone} accent />
            {town.inspector_cell_phone && <Row label="Cell" value={town.inspector_cell_phone} accent />}
            <Row label="Email" value={town.inspector_email} />
          </Section>
        )}

        {/* Additional named contacts from town_contacts */}
        {(data.contacts ?? []).length > 0 && (() => {
          const depts = [...new Set((data.contacts ?? []).map(c => c.department))];
          return depts.map(dept => (
            <Section key={dept} title={dept} icon="📞">
              {(data.contacts ?? []).filter(c => c.department === dept).map((c, i) => (
                <div key={i} className={i > 0 ? 'pt-3 mt-3 border-t border-slate-800' : ''}>
                  {c.name && <p className="text-slate-100 text-sm font-semibold mb-1">{c.name}{c.title ? <span className="text-slate-400 font-normal"> — {c.title}</span> : null}</p>}
                  {c.phone && <Row label="Phone" value={c.phone} accent />}
                  {c.cell_phone && <Row label="Cell" value={c.cell_phone} accent />}
                  {c.email && <Row label="Email" value={c.email} />}
                </div>
              ))}
            </Section>
          ));
        })()}

        {/* NHDOT Contact */}
        {isStateHighway && district && (
          <Section title="NHDOT District Contact" icon="🛤️">
            <Row label="District" value={`District ${district.district_number}`} />
            <Row label="Office" value={district.hq_city} />
            <Row label="Phone" value={district.phone} accent />
            <Row label="Email" value={district.email} />
            <Row label="Address" value={district.office_address} />
          </Section>
        )}

        {/* Town Notes */}
        {town?.notes && (
          <Section title="Town Notes" icon="📝">
            <p className="text-slate-300 text-sm leading-relaxed">{town.notes}</p>
          </Section>
        )}

        {/* Moratorium Due Diligence */}
        <Section title="Due Diligence Required — Verify No Moratoriums Exist" icon="📋">
          <p className="text-slate-300 text-sm leading-relaxed mb-3">
            Before mobilizing, the contractor must independently verify with the{' '}
            {params.town ? `${params.town} DPW` : 'local DPW'} that no active pavement moratorium exists
            on the proposed work area. Moratorium lists are updated periodically and are not always reflected
            in permit systems at the time of application.
          </p>
          {moratoriumAnomalies.length > 0 ? (
            <div className="mt-2">
              <p className="text-amber-400 font-semibold text-sm mb-2">⚠ Known Moratorium Alert for {params.town}:</p>
              <AnomalyBanner anomalies={moratoriumAnomalies} />
            </div>
          ) : (
            <div className="bg-slate-800 rounded-xl p-3">
              <p className="text-slate-400 text-sm">
                No moratorium alerts on file for {params.town || 'this municipality'}. Verify directly
                with DPW — this does not guarantee all roads are clear.
              </p>
            </div>
          )}
          {town?.dpw_phone && (
            <p className="text-slate-500 text-xs mt-3">
              {params.town} DPW: {town.dpw_phone}{town.dpw_email ? ` · ${town.dpw_email}` : ''}
            </p>
          )}
        </Section>

        {/* Dig Safe warning — only shown if not called */}
        {params.digSafe === 'not_called' && (
          <div className="bg-red-950 border-2 border-red-600 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <span className="text-3xl shrink-0">🚨</span>
              <div>
                <p className="font-black text-red-300 text-lg mb-2">STOP — Do Not Dig</p>
                <p className="text-red-200 text-sm leading-relaxed mb-3">
                  You cannot legally break ground in NH without a valid Dig Safe ticket. Call or go online now:
                </p>
                <div className="space-y-2">
                  <a
                    href="tel:811"
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-3 rounded-xl transition-colors text-base"
                  >
                    📞 Call 811 Now
                  </a>
                  <p className="text-red-400 text-xs">
                    Available 24/7 · NH requires 72-hour notice (not counting weekends/holidays) ·
                    Ticket valid for 30 days · Re-notify if work is delayed past expiration
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Night Work disclosures */}
        {nightWorkAnomalies.length > 0 && (
          <div>
            <AnomalyBanner anomalies={nightWorkAnomalies} />
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3 no-print pb-8">
          <button
            onClick={() => handlePrint()}
            className="flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-lg py-5 rounded-2xl transition-colors min-h-[72px]"
          >
            Download as PDF
          </button>
          <button
            onClick={saveToHistory}
            disabled={saving || saved}
            className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-100 font-bold text-base py-4 rounded-2xl border border-slate-700 transition-colors min-h-[64px]"
          >
            {saved ? '✓ Saved to Job History' : saving ? 'Saving...' : 'Save to Job History'}
          </button>
          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-base py-4 rounded-2xl border border-slate-700 transition-colors min-h-[64px]"
          >
            Share via Text or Email
          </button>
          <button
            onClick={() => router.push('/wizard')}
            className="flex items-center justify-center gap-3 text-slate-400 hover:text-slate-100 font-semibold text-base py-3 transition-colors"
          >
            ← New Job Lookup
          </button>
        </div>
      </div>

      {/* Hidden clean print report */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div ref={printReportRef}>
          <PrintReport params={params} data={data} />
        </div>
      </div>
    </div>
  );
}
