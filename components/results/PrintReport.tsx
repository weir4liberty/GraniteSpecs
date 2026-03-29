'use client';

import { SHORING_REQUIREMENTS, ASPHALT_CUT_SQFT } from '@/lib/constants';
import type { Town, NHDOTDistrict, MunicipalAnomaly, RepairMethodPermission, TownPermit, TownContact } from '@/types';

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
  indoorPlumbing: string;
  asphaltCut: string;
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
const LOCATION_LABELS: Record<string, string> = {
  yard: 'In the Yard / Easement', roadway: 'In the Roadway', inside_home: 'Inside the Home',
};
const ROAD_LABELS: Record<string, string> = {
  residential: 'Residential Street', collector: 'Collector / Main Road', state_highway: 'State Highway',
};
const DEPTH_LABELS: Record<string, string> = {
  under_4ft: 'Under 4 Feet', '4_to_6ft': '4 to 6 Feet',
  '6_to_8ft': '6 to 8 Feet', '8ft_plus': '8 Feet or Deeper',
};
const PIPE_LABELS: Record<string, string> = {
  '4in': '4 Inch', '6in': '6 Inch', '8in': '8 Inch', '10in': '10 Inch', '12in_plus': '12 Inch or Larger',
};

const s = {
  page: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    backgroundColor: '#ffffff',
    color: '#111111',
    padding: '32px',
    fontSize: '11pt',
    lineHeight: '1.5',
  } as React.CSSProperties,
  header: {
    borderBottom: '2px solid #111',
    paddingBottom: '12px',
    marginBottom: '20px',
  } as React.CSSProperties,
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '6px',
  } as React.CSSProperties,
  logoBox: {
    width: '28px',
    height: '28px',
    backgroundColor: '#f59e0b',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '11px',
    color: '#111',
  } as React.CSSProperties,
  h1: {
    fontSize: '20pt',
    fontWeight: '900',
    margin: '0 0 2px 0',
  } as React.CSSProperties,
  subtitle: {
    fontSize: '9pt',
    color: '#555',
    margin: 0,
  } as React.CSSProperties,
  section: {
    marginBottom: '18px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    overflow: 'hidden',
    pageBreakInside: 'avoid',
  } as React.CSSProperties,
  sectionHead: {
    backgroundColor: '#f3f4f6',
    padding: '7px 14px',
    fontWeight: '700',
    fontSize: '10pt',
    borderBottom: '1px solid #ccc',
  } as React.CSSProperties,
  sectionBody: {
    padding: '10px 14px',
  } as React.CSSProperties,
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '5px 0',
    borderBottom: '1px solid #eee',
    fontSize: '10pt',
  } as React.CSSProperties,
  rowLast: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '5px 0',
    fontSize: '10pt',
  } as React.CSSProperties,
  label: { color: '#555' } as React.CSSProperties,
  value: { fontWeight: '600', textAlign: 'right' as const, maxWidth: '60%' },
  accent: { fontWeight: '700', color: '#78350f', textAlign: 'right' as const, maxWidth: '60%' },
  alert: {
    backgroundColor: '#fef3c7',
    border: '1px solid #d97706',
    borderRadius: '4px',
    padding: '8px 12px',
    fontSize: '10pt',
    marginBottom: '8px',
  } as React.CSSProperties,
  alertRed: {
    backgroundColor: '#fee2e2',
    border: '1px solid #dc2626',
    borderRadius: '4px',
    padding: '8px 12px',
    fontSize: '10pt',
    marginBottom: '8px',
  } as React.CSSProperties,
  alertBlue: {
    backgroundColor: '#eff6ff',
    border: '1px solid #3b82f6',
    borderRadius: '4px',
    padding: '8px 12px',
    fontSize: '10pt',
    marginBottom: '8px',
  } as React.CSSProperties,
  alertGreen: {
    backgroundColor: '#d1fae5',
    border: '1px solid #059669',
    borderRadius: '4px',
    padding: '8px 12px',
    fontSize: '10pt',
    marginBottom: '8px',
  } as React.CSSProperties,
  pill: (color: 'green' | 'orange' | 'red') => ({
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: '999px',
    fontWeight: '700',
    fontSize: '10pt',
    marginBottom: '8px',
    backgroundColor: color === 'green' ? '#d1fae5' : color === 'orange' ? '#fef3c7' : '#fee2e2',
    color: color === 'green' ? '#065f46' : color === 'orange' ? '#78350f' : '#7f1d1d',
    border: `1px solid ${color === 'green' ? '#059669' : color === 'orange' ? '#d97706' : '#dc2626'}`,
  } as React.CSSProperties),
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    marginTop: '10px',
  } as React.CSSProperties,
  summaryCell: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '4px',
    padding: '6px 10px',
    fontSize: '10pt',
  } as React.CSSProperties,
  summaryCellLabel: { fontSize: '8pt', color: '#888', display: 'block' } as React.CSSProperties,
  olItem: {
    display: 'flex',
    gap: '10px',
    padding: '4px 0',
    fontSize: '10pt',
    alignItems: 'flex-start',
  } as React.CSSProperties,
  stepNum: {
    minWidth: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#f3f4f6',
    border: '1px solid #aaa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '8pt',
    fontWeight: '700',
    flexShrink: 0,
  } as React.CSSProperties,
  bigCost: {
    fontSize: '16pt',
    fontWeight: '900',
    color: '#78350f',
  } as React.CSSProperties,
};

function PR({ label, value, accent, last, href }: { label: string; value?: string | null; accent?: boolean; last?: boolean; href?: string }) {
  if (!value) return null;
  return (
    <div style={last ? s.rowLast : s.row}>
      <span style={s.label}>{label}</span>
      {href ? (
        <a href={href} style={{ ...s.accent, textDecoration: 'underline' }}>{value}</a>
      ) : (
        <span style={accent ? s.accent : s.value}>{value}</span>
      )}
    </div>
  );
}

function Sec({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={s.section}>
      <div style={s.sectionHead}>{icon} {title}</div>
      <div style={s.sectionBody}>{children}</div>
    </div>
  );
}

export function PrintReport({ params, data }: Props) {
  const town = data.town;
  const isRoadway = params.location === 'roadway';
  const isStateHighway = params.roadType === 'state_highway';
  const shoring = data.shoringRequirements ?? SHORING_REQUIREMENTS[params.depth] ?? SHORING_REQUIREMENTS['under_4ft'];
  const plumbingAffected = params.indoorPlumbing && params.indoorPlumbing !== 'not_affected';
  const asphaltCutData = params.asphaltCut && params.asphaltCut !== 'none' ? ASPHALT_CUT_SQFT[params.asphaltCut] : null;
  const moratoriumAnomalies = data.anomalies.filter(a => a.anomaly_type?.toLowerCase().includes('moratorium'));
  const mainAnomalies = data.anomalies.filter(a => !a.anomaly_type?.toLowerCase().includes('moratorium'));

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.logo}>
          <div style={s.logoBox}>GS</div>
          <strong>GraniteSpecs</strong>
        </div>
        <h1 style={s.h1}>{params.town}, NH — Job Specification Report</h1>
        <p style={s.subtitle}>{params.county} County · Generated {new Date().toLocaleDateString()}</p>
      </div>

      {/* Job Summary */}
      <Sec title="Job Summary" icon="📋">
        <div style={s.summaryGrid}>
          {[
            ['Utility', UTILITY_LABELS[params.utility] || params.utility],
            ['Location', LOCATION_LABELS[params.location] || params.location],
            params.method ? ['Repair Method', METHOD_LABELS[params.method] || params.method] : null,
            params.roadType ? ['Road Type', ROAD_LABELS[params.roadType] || params.roadType] : null,
            ['Pipe Size', PIPE_LABELS[params.pipeSize] || params.pipeSize],
            ['Excavation Depth', DEPTH_LABELS[params.depth] || params.depth],
          ].filter(Boolean).map(([label, value], i) => (
            <div key={i} style={s.summaryCell}>
              <span style={s.summaryCellLabel}>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </Sec>

      {/* Municipal Alerts */}
      {mainAnomalies.length > 0 && (
        <Sec title="Municipal Alerts" icon="⚠️">
          {mainAnomalies.map((a, i) => (
            <div key={i} style={a.alert_level === 'red' ? s.alertRed : a.alert_level === 'blue' ? s.alertBlue : s.alert}>
              <strong>{a.title}</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '9.5pt' }}>{a.description}</p>
              {a.contact_name && (
                <p style={{ margin: '4px 0 0 0', fontSize: '9pt', color: '#555' }}>
                  Contact: {a.contact_name}{a.contact_phone ? ` · ${a.contact_phone}` : ''}
                </p>
              )}
            </div>
          ))}
        </Sec>
      )}

      {/* Permit Fees */}
      <Sec title="Permit Fees" icon="📋">
        {town ? (
          <>
            {(data.permits ?? []).length > 0 ? (
              (data.permits ?? [])
                .filter((p) => {
                  const t = p.permit_type.toLowerCase();
                  const effectivelyExcavating = true; // print report always shows all excavation permits
                  const isRoadOpening =
                    t.includes('road open') || t.includes('street open') ||
                    t.includes('asphalt open') || t.includes('pavement open') ||
                    t.includes('opening permit') || t.includes('cut permit') ||
                    t.includes('right of way') || t.includes('row permit') ||
                    t.includes('highway permit') || t.includes('road permit');
                  if (isRoadOpening) return isRoadway && effectivelyExcavating;
                  const isPlumbing = t.includes('plumb') || t.includes('mechanical permit') || t.includes('building permit');
                  if (isPlumbing) return !!plumbingAffected;
                  const isWaterOnly = t.includes('water') && !t.includes('sewer') && !t.includes('excavat') && !t.includes('trench') && !t.includes('utility');
                  if (isWaterOnly) return params.utility === 'water';
                  const isSewerOnly = (t.includes('sewer') || t.includes('liner') || t.includes('cipp') || t.includes('pipe burst') || t.includes('lateral')) && !t.includes('water') && !t.includes('excavat') && !t.includes('trench');
                  if (isSewerOnly) return params.utility === 'sewer';
                  const isStormOnly = (t.includes('storm') || t.includes('stormwater')) && !t.includes('sewer') && !t.includes('water dept');
                  if (isStormOnly) return params.utility === 'storm';
                  return true;
                })
                .map((p, i, arr) => (
                  <PR
                    key={p.id}
                    label={p.permit_type}
                    value={p.cost != null ? `$${Number(p.cost).toFixed(2)}${p.cost_unit && p.cost_unit !== 'flat' ? ` / ${p.cost_unit.replace('_', ' ')}` : ''}` : 'Contact DPW'}
                    accent={p.cost != null}
                    last={i === arr.length - 1}
                  />
                ))
            ) : (
              <>
                {town.permit_excavation_cost != null && (
                  <PR label="Excavation Permit" value={`$${town.permit_excavation_cost.toFixed(2)}`} accent />
                )}
                {isRoadway && town.permit_road_opening_cost != null && (
                  <PR label="Road Opening Permit" value={`$${town.permit_road_opening_cost.toFixed(2)}`} accent />
                )}
                {params.utility === 'sewer' && town.permit_sewer_cost != null && (
                  <PR label="Sewer Connection Permit" value={`$${town.permit_sewer_cost.toFixed(2)}`} accent last />
                )}
              </>
            )}
            <p style={{ fontSize: '8.5pt', color: '#888', marginTop: '6px' }}>
              Always confirm current fees with the Building/DPW before submitting your bid.
              {town.last_verified_date && ` Verified ${new Date(town.last_verified_date).toLocaleDateString()}.`}
            </p>
          </>
        ) : (
          <p style={{ color: '#555', fontSize: '10pt' }}>Contact {params.town} DPW for current permit fees.</p>
        )}
      </Sec>

      {/* Road Jurisdiction */}
      {isRoadway && (
        <Sec title="Road Jurisdiction" icon="🛣️">
          <PR label="Jurisdiction" value={isStateHighway ? 'NHDOT State Highway' : `${params.town} DPW`} accent />
          {isStateHighway && data.district && (
            <>
              <PR label="NHDOT District" value={`District ${data.district.district_number} — ${data.district.hq_city}`} />
              <PR label="Phone" value={data.district.phone} />
              <PR label="Email" value={data.district.email} last />
              <div style={{ ...s.alert, marginTop: '8px' }}>
                State Highway Utility Permit required from NHDOT in addition to local permit. Allow 10–20 business days.
              </div>
            </>
          )}
        </Sec>
      )}

      {/* Repair Method */}
      {params.utility === 'sewer' && params.method && (
        <Sec title="Repair Method Authorization" icon="✅">
          {data.repairPermission ? (
            <>
              <div style={s.pill(
                data.repairPermission.permission_status === 'allowed' ? 'green' :
                data.repairPermission.permission_status === 'conditional' ? 'orange' : 'red'
              )}>
                {data.repairPermission.permission_status === 'allowed' ? '✓ Allowed' :
                 data.repairPermission.permission_status === 'conditional' ? '⚠ Conditional Approval' :
                 '✗ Not Permitted'}
              </div>
              {data.repairPermission.denial_reason && (
                <p style={{ color: '#7f1d1d', fontSize: '10pt' }}>{data.repairPermission.denial_reason}</p>
              )}
              {data.repairPermission.conditions && (
                <p style={{ fontSize: '10pt', marginBottom: '6px' }}><strong>Conditions:</strong> {data.repairPermission.conditions}</p>
              )}
              {data.repairPermission.required_standards && (
                <PR label="Required Standard" value={data.repairPermission.required_standards} />
              )}
              {data.repairPermission.cctv_required_before && (
                <PR label="Pre-Construction CCTV" value="Required" />
              )}
              {data.repairPermission.cctv_required_after && (
                <PR label="Post-Construction CCTV" value="Required" last />
              )}
              {params.method === 'pipe_burst' && (
                <div style={{ ...s.alertBlue, marginTop: '8px' }}>
                  <strong>Utility Conflict — Contractor Due Diligence:</strong> If the sewer pipeline crosses or runs
                  parallel to any underground utility, confirm depths and directionality of all adjacent utilities before
                  pipe bursting. Pothole any suspected crossings. Do not proceed without clearance from utility owners.
                </div>
              )}
            </>
          ) : (
            <p style={{ color: '#555' }}>Contact {params.town} DPW to confirm approval for {METHOD_LABELS[params.method] ?? params.method}.</p>
          )}
        </Sec>
      )}

      {/* Pavement Restoration */}
      {isRoadway && town && (
        <Sec title="Pavement Restoration Requirements" icon="🏗️">
          <PR label="Cutback Each Side" value={`${town.cutback_inches ?? 12} inches`} />
          <PR label="Saw Cut Required" value={town.saw_cut_required ? 'Yes — full-depth saw cut required' : 'Recommended'} />
          <PR label="Base Course" value={town.base_course_spec} />
          <PR label="Surface Course" value={town.surface_course_spec} />
          <PR label="Temporary Patch Max" value={town.temp_patch_max_days ? `${town.temp_patch_max_days} days` : 'Contact DPW'} last />
        </Sec>
      )}

      {/* Asphalt Cost Estimate */}
      {asphaltCutData && (
        <Sec title="Asphalt Restoration Cost Estimate" icon="💰">
          <PR label="Opening Size" value={asphaltCutData.label} />
          <PR label={'Base Course (4" compacted crusher run)'} value={`$${asphaltCutData.baseCostLow}–$${asphaltCutData.baseCostHigh} / sq ft`} />
          <PR label={'Surface Course (2" Type B asphalt)'} value={`$${asphaltCutData.surfaceCostLow}–$${asphaltCutData.surfaceCostHigh} / sq ft`} last />
          <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fef3c7', border: '1px solid #d97706', borderRadius: '4px' }}>
            <div style={{ fontSize: '8.5pt', color: '#78350f' }}>Estimated Total Range</div>
            <div style={s.bigCost}>
              ${(asphaltCutData.low * (asphaltCutData.baseCostLow + asphaltCutData.surfaceCostLow)).toLocaleString()}
              {' – '}
              ${(asphaltCutData.high * (asphaltCutData.baseCostHigh + asphaltCutData.surfaceCostHigh)).toLocaleString()}
            </div>
          </div>
          <p style={{ fontSize: '8.5pt', color: '#888', marginTop: '6px' }}>
            For budgeting only. Confirm actual specs and rates with DPW before bidding.
          </p>
        </Sec>
      )}

      {/* Plumbing Permit */}
      {plumbingAffected && (
        <Sec title="Plumbing Permit Requirements" icon="🔧">
          <div style={{ ...s.alert, marginBottom: '10px' }}>
            Interior plumbing work requires a <strong>Plumbing Permit</strong> from the{' '}
            {params.town || 'local'} Building Department — separate from any DPW excavation permit.
          </div>
          <PR label="Permit Authority" value={`${params.town || 'Local'} Building Department`} />
          <PR label="Licensed Plumber Required" value="Yes — Licensed Master Plumber (or journeyman under a master)" />
          <PR label="Rough-In Inspection" value="Required before closing walls or covering pipe" />
          <PR label="Final Inspection" value="Required upon completion" last />
          <p style={{ fontSize: '8.5pt', color: '#888', marginTop: '6px' }}>
            Typical NH fee: $75–$300 base + $10–$30 per fixture. RSA 329-A governs NH plumber licensing.
          </p>
          {params.indoorPlumbing === 'emergency_repair' && (
            <div style={{ ...s.alertRed, marginTop: '8px' }}>
              <strong>Emergency:</strong> Work may begin to stop active damage, but permit must be applied for the next business day. Document with photos and timestamps.
            </div>
          )}
        </Sec>
      )}

      {/* Traffic Control */}
      {isRoadway && (
        <Sec title="Traffic Control & Police Detail" icon="🚦">
          <div style={{ ...s.alertRed, marginBottom: '10px' }}>
            <strong>Police Detail Required</strong> — Any roadway excavation requires a certified police officer
            traffic detail. Flaggers alone are not sufficient. Arrange directly with the local police department
            before work begins. Typical cost: $65–$110/hour per officer.
          </div>
          {town && (
            <>
              <PR label="Minimum Officers" value={`${town.traffic_min_officers ?? 1} officer(s)`} />
              <PR label="Lane Rules" value={isStateHighway ? 'NHDOT Standard — one lane each direction or lane closure permit' : `${params.town} DPW standard`} last />
            </>
          )}
        </Sec>
      )}

      {/* Shoring */}
      <Sec title="Shoring Requirements" icon="🏗️">
        <div style={s.pill(params.depth === 'under_4ft' ? 'green' : params.depth === '8ft_plus' ? 'red' : 'orange')}>
          {shoring.label}
        </div>
        <p style={{ fontSize: '10pt', marginBottom: '4px' }}>{shoring.detail}</p>
        <p style={{ fontSize: '8.5pt', color: '#555', fontFamily: 'monospace' }}>{shoring.osha}</p>
      </Sec>

      {/* Trench Specs */}
      <Sec title="Trench & Backfill Specifications" icon="⛏️">
        {data.trenchSpecs.split('\n').map((line, i) => (
          <div key={i} style={{ display: 'flex', gap: '8px', padding: '3px 0', fontSize: '10pt' }}>
            <span style={{ color: '#d97706', flexShrink: 0 }}>•</span>
            <span>{line}</span>
          </div>
        ))}
      </Sec>

      {/* Inspection Steps */}
      <Sec title="Inspection Process" icon="🔍">
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {data.inspectionSteps.map((step, i) => (
            <li key={i} style={s.olItem}>
              <div style={s.stepNum}>{i + 1}</div>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Sec>

      {/* DPW Contact */}
      <Sec title="DPW Contact" icon="📞">
        {town ? (
          <>
            <PR label="Name" value={town.dpw_name} />
            <PR label="Telephone" value={town.dpw_phone} accent />
            {town.dpw_direct_phone && <PR label="Direct" value={town.dpw_direct_phone} accent />}
            {town.dpw_cell_phone && <PR label="Cell" value={town.dpw_cell_phone} accent />}
            <PR label="Email" value={town.dpw_email} />
            <PR label="Website" value={town.dpw_website} href={town.dpw_website ?? undefined} last />
          </>
        ) : (
          <p style={{ color: '#555' }}>Search "{params.town} NH DPW" for contact information.</p>
        )}
      </Sec>

      {/* Inspector Contact */}
      {town?.inspector_name && (
        <Sec title="Inspector Contact" icon="👷">
          <PR label="Name" value={town.inspector_name} />
          <PR label="Phone" value={town.inspector_phone} accent />
          {town.inspector_cell_phone && <PR label="Cell" value={town.inspector_cell_phone} accent />}
          <PR label="Email" value={town.inspector_email} last />
        </Sec>
      )}

      {/* Additional named contacts */}
      {(data.contacts ?? []).length > 0 && (() => {
        const depts = [...new Set((data.contacts ?? []).map(c => c.department))];
        return depts.map(dept => {
          const deptContacts = (data.contacts ?? []).filter(c => c.department === dept);
          return (
            <Sec key={dept} title={dept} icon="📞">
              {deptContacts.map((c, i) => (
                <div key={i} style={i > 0 ? { borderTop: '1px solid #e5e7eb', marginTop: '8px', paddingTop: '8px' } : {}}>
                  {c.name && <p style={{ fontWeight: 600, fontSize: '10pt', marginBottom: '4px' }}>{c.name}{c.title ? <span style={{ fontWeight: 400, color: '#6b7280' }}> — {c.title}</span> : null}</p>}
                  {c.phone && <PR label="Phone" value={c.phone} accent />}
                  {c.cell_phone && <PR label="Cell" value={c.cell_phone} accent />}
                  {c.email && <PR label="Email" value={c.email} last={!c.phone && !c.cell_phone} />}
                </div>
              ))}
            </Sec>
          );
        });
      })()}

      {/* NHDOT Contact */}
      {isStateHighway && data.district && (
        <Sec title="NHDOT District Contact" icon="🛤️">
          <PR label="District" value={`District ${data.district.district_number}`} />
          <PR label="Office" value={data.district.hq_city} />
          <PR label="Phone" value={data.district.phone} accent />
          <PR label="Email" value={data.district.email} />
          <PR label="Address" value={data.district.office_address} last />
        </Sec>
      )}

      {/* Town Notes */}
      {town?.notes && (
        <Sec title="Town Notes" icon="📝">
          <p style={{ fontSize: '10pt', lineHeight: '1.6' }}>{town.notes}</p>
        </Sec>
      )}

      {/* Moratorium Due Diligence */}
      <Sec title="Due Diligence Required — Verify No Moratoriums Exist" icon="📋">
        <p style={{ fontSize: '10pt', marginBottom: '8px' }}>
          Before mobilizing, the contractor must independently verify with the{' '}
          {params.town ? `${params.town} DPW` : 'local DPW'} that no active pavement moratorium exists
          on the proposed work area. Moratorium lists are updated periodically.
        </p>
        {moratoriumAnomalies.length > 0 ? (
          moratoriumAnomalies.map((a, i) => (
            <div key={i} style={s.alert}>
              <strong>{a.title}</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '9.5pt' }}>{a.description}</p>
              {a.potential_extra_cost && (
                <p style={{ margin: '4px 0 0 0', fontSize: '9pt', color: '#7f1d1d' }}>
                  Potential extra cost: ${a.potential_extra_cost.toLocaleString()}
                </p>
              )}
              {a.contact_name && (
                <p style={{ margin: '4px 0 0 0', fontSize: '9pt', color: '#555' }}>
                  Contact: {a.contact_name}{a.contact_phone ? ` · ${a.contact_phone}` : ''}
                </p>
              )}
            </div>
          ))
        ) : (
          <p style={{ fontSize: '10pt', color: '#555' }}>
            No moratorium alerts on file — verify directly with DPW before mobilizing.
          </p>
        )}
      </Sec>

      <p style={{ fontSize: '8pt', color: '#aaa', textAlign: 'center', marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
        Generated by GraniteSpecs · {new Date().toLocaleDateString()} · For informational use only — verify all requirements with local authorities before bidding.
      </p>
    </div>
  );
}
