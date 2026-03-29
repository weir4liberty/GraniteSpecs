export const NH_COUNTIES_AND_TOWNS: Record<string, string[]> = {
  Belknap: [
    'Alton', 'Barnstead', 'Belmont', 'Center Harbor', 'Gilford',
    'Gilmanton', 'Laconia', 'Meredith', 'New Hampton', 'Sanbornton', 'Tilton',
  ],
  Carroll: [
    'Bartlett', 'Brookfield', 'Chatham', 'Conway', 'Eaton', 'Effingham',
    'Freedom', 'Jackson', 'Madison', 'Moultonborough', 'Ossipee',
    'Sandwich', 'Tamworth', 'Tuftonboro', 'Wakefield', 'Wolfeboro',
  ],
  Cheshire: [
    'Alstead', 'Chesterfield', 'Dublin', 'Fitzwilliam', 'Gilsum',
    'Harrisville', 'Hinsdale', 'Jaffrey', 'Keene', 'Langdon', 'Marlborough',
    'Marlow', 'Nelson', 'Richmond', 'Rindge', 'Stoddard', 'Sullivan',
    'Surry', 'Swanzey', 'Troy', 'Walpole', 'Westmoreland', 'Winchester',
  ],
  Coos: [
    'Berlin', 'Colebrook', 'Columbia', 'Dalton', 'Dummer', 'Errol',
    'Gorham', 'Jefferson', 'Lancaster', 'Milan', 'Northumberland',
    'Pittsburg', 'Randolph', 'Shelburne', 'Stark', 'Stratford', 'Whitefield',
  ],
  Grafton: [
    'Alexandria', 'Ashland', 'Bath', 'Bethlehem', 'Bristol', 'Campton',
    'Canaan', 'Enfield', 'Franconia', 'Hanover', 'Haverhill', 'Holderness',
    'Lebanon', 'Lincoln', 'Lisbon', 'Littleton', 'Lyme', 'Monroe',
    'Orford', 'Piermont', 'Plymouth', 'Rumney', 'Thornton', 'Warren',
    'Waterville Valley', 'Wentworth', 'Woodstock',
  ],
  Hillsborough: [
    'Amherst', 'Antrim', 'Bedford', 'Bennington', 'Brookline', 'Deering',
    'Francestown', 'Goffstown', 'Greenfield', 'Greenville', 'Hancock',
    'Hillsborough', 'Hollis', 'Hudson', 'Litchfield', 'Lyndeborough',
    'Manchester', 'Mason', 'Merrimack', 'Milford', 'Mont Vernon', 'Nashua',
    'New Boston', 'New Ipswich', 'Pelham', 'Sharon', 'Temple', 'Weare', 'Wilton',
  ],
  Merrimack: [
    'Allenstown', 'Andover', 'Boscawen', 'Bow', 'Bradford', 'Canterbury',
    'Chichester', 'Concord', 'Danbury', 'Dunbarton', 'Epsom', 'Franklin',
    'Henniker', 'Hill', 'Hooksett', 'Hopkinton', 'Loudon', 'Newbury',
    'New London', 'Northfield', 'Pembroke', 'Pittsfield', 'Salisbury',
    'Sutton', 'Warner', 'Webster', 'Wilmot',
  ],
  Rockingham: [
    'Atkinson', 'Auburn', 'Brentwood', 'Candia', 'Chester', 'Danville',
    'Deerfield', 'Derry', 'East Kingston', 'Epping', 'Exeter', 'Fremont',
    'Greenland', 'Hampstead', 'Hampton', 'Hampton Falls', 'Kensington',
    'Kingston', 'Londonderry', 'New Castle', 'Newfields', 'Newington',
    'Newmarket', 'Newton', 'North Hampton', 'Northwood', 'Nottingham',
    'Plaistow', 'Portsmouth', 'Raymond', 'Rye', 'Salem', 'Sandown',
    'Seabrook', 'Stratham', 'Windham',
  ],
  Strafford: [
    'Barrington', 'Dover', 'Durham', 'Farmington', 'Lee', 'Madbury',
    'Middleton', 'Milton', 'New Durham', 'Rochester', 'Rollinsford',
    'Somersworth', 'Strafford',
  ],
  Sullivan: [
    'Acworth', 'Charlestown', 'Claremont', 'Cornish', 'Croydon', 'Goshen',
    'Grantham', 'Lempster', 'Newport', 'Plainfield', 'Springfield',
    'Sunapee', 'Unity', 'Washington',
  ],
};

export const NH_COUNTIES = Object.keys(NH_COUNTIES_AND_TOWNS).sort();

// Towns with full data seeded in the database
export const SEEDED_TOWNS = ['Manchester', 'Nashua', 'Concord'];

export const UTILITY_OPTIONS = [
  { value: 'water', label: 'Water Line', icon: '💧', description: 'Potable water main or service' },
  { value: 'sewer', label: 'Sewer Line', icon: '🔄', description: 'Sanitary sewer main or lateral' },
  { value: 'storm', label: 'Storm Drain', icon: '🌧️', description: 'Storm water drainage system' },
  { value: 'lateral', label: 'Service Lateral', icon: '🏠', description: 'Building service connection' },
] as const;

export const REPAIR_METHOD_OPTIONS = [
  { value: 'cipp', label: 'Trenchless Liner (CIPP)', icon: '🔧', description: 'Cured-in-place pipe lining' },
  { value: 'pipe_burst', label: 'Pipe Burst', icon: '💥', description: 'Pneumatic or hydraulic pipe bursting' },
  { value: 'open_cut', label: 'Full Open Cut', icon: '⛏️', description: 'Full open cut replacement' },
  { value: 'point_repair', label: 'Point Repair', icon: '📍', description: 'Localized spot repair' },
] as const;

export const WORK_LOCATION_OPTIONS = [
  { value: 'yard', label: 'In the Yard / Easement', icon: '🏡', description: 'Private property or utility easement' },
  { value: 'roadway', label: 'In the Roadway', icon: '🚧', description: 'Within the public right-of-way' },
  { value: 'inside_home', label: 'Inside the Home', icon: '🏠', description: 'Interior work — basement, crawlspace, or building interior' },
] as const;

export const NEIGHBOR_PROPERTY_OPTIONS = [
  { value: 'no', label: 'No — All Work on Job Property', icon: '✅', description: 'Excavation stays within the project property boundary' },
  { value: 'yes_easement', label: 'Yes — Within an Existing Easement', icon: '📄', description: 'A recorded utility easement already covers the neighboring area' },
  { value: 'yes_no_easement', label: 'Yes — No Easement in Place', icon: '⚠️', description: 'May need to cross a neighbor\'s property without an easement' },
  { value: 'unknown', label: 'Unknown / Need to Verify', icon: '❓', description: 'Not yet confirmed — need to check property lines' },
] as const;

export const DIGSAFE_OPTIONS = [
  { value: 'no_digging', label: 'No Digging Necessary', icon: '🚫', description: 'Trenchless or interior work — no ground excavation required' },
  { value: 'called_and_clear', label: '811 Called — Area Marked & Clear', icon: '✅', description: 'Dig Safe locates are complete and marked on the ground' },
  { value: 'called_waiting', label: '811 Called — Waiting on Locates', icon: '⏳', description: 'Called in, locates not yet completed' },
  { value: 'not_called', label: 'Have Not Called 811 Yet', icon: '🚨', description: 'Need to call before any digging begins' },
  { value: 'emergency', label: 'Emergency — Immediate Response', icon: '🆘', description: 'Emergency excavation — expedited locate process required' },
] as const;

export const ROAD_TYPE_OPTIONS = [
  { value: 'residential', label: 'Residential Street', icon: '🏘️', description: 'Local residential road' },
  { value: 'collector', label: 'Collector / Main Road', icon: '🛣️', description: 'Town collector or arterial' },
  { value: 'state_highway', label: 'State Highway', icon: '🛤️', description: 'NH DOT maintained route' },
] as const;

export const WORK_TYPE_OPTIONS = [
  { value: 'new_install', label: 'New Installation', icon: '🆕', description: 'Brand new utility installation' },
  { value: 'replace', label: 'Replace Existing Line', icon: '🔄', description: 'Full replacement of existing pipe' },
  { value: 'emergency', label: 'Emergency Repair', icon: '🚨', description: 'Emergency break or failure repair' },
  { value: 'service_tiein', label: 'Service Tie-In', icon: '🔗', description: 'Connect to existing main' },
] as const;

export const PIPE_SIZE_OPTIONS = [
  { value: '4in', label: '4 Inch', description: 'Standard residential lateral' },
  { value: '6in', label: '6 Inch', description: 'Residential main / small lateral' },
  { value: '8in', label: '8 Inch', description: 'Standard water/sewer main' },
  { value: '10in', label: '10 Inch', description: 'Medium distribution main' },
  { value: '12in_plus', label: '12 Inch or Larger', description: 'Transmission main' },
] as const;

export const WATER_PIPE_SIZE_OPTIONS = [
  { value: '0.5in', label: '1/2 Inch', description: 'Interior fixture supply line' },
  { value: '0.75in', label: '3/4 Inch', description: 'Standard residential service line' },
  { value: '1in', label: '1 Inch', description: 'Larger residential or small commercial service' },
  { value: '1.25in', label: '1-1/4 Inch', description: 'Small commercial service' },
  { value: '1.5in', label: '1-1/2 Inch', description: 'Commercial service line' },
  { value: '2in', label: '2 Inch', description: 'Large commercial or multi-family service' },
  { value: '2in_plus', label: '2 Inch or Larger', description: 'Main replacement or large commercial' },
] as const;

export const PIPE_MATERIAL_OPTIONS_WATER = [
  { value: 'unknown', label: 'Unknown', icon: '❓', description: 'Material not confirmed — verify before work begins' },
  { value: 'copper', label: 'Copper', icon: '🔶', description: 'Type K, L, or M copper service line — most common residential' },
  { value: 'pex', label: 'PEX', icon: '🔵', description: 'Cross-linked polyethylene — modern flexible tubing' },
  { value: 'galvanized_steel', label: 'Galvanized Steel', icon: '⚙️', description: 'Older steel pipe with zinc coating — common pre-1970s' },
  { value: 'cpvc', label: 'CPVC', icon: '🟡', description: 'Chlorinated PVC — rigid plastic, common 1970s–1990s' },
  { value: 'lead', label: 'Lead', icon: '⚠️', description: 'Pre-1986 service lines — LSL replacement may be required' },
  { value: 'polyethylene', label: 'Polyethylene (PE)', icon: '🟢', description: 'Black poly pipe — common in rural and older residential' },
] as const;

export const PIPE_MATERIAL_OPTIONS_SEWER = [
  { value: 'unknown', label: 'Unknown', icon: '❓', description: 'Material not confirmed — CCTV inspection recommended before work' },
  { value: 'pvc', label: 'PVC', icon: '⬜', description: 'Polyvinyl chloride — modern standard for new installs' },
  { value: 'clay', label: 'Vitrified Clay', icon: '🟫', description: 'Clay tile pipe — common pre-1970s residential laterals' },
  { value: 'orangeburg', label: 'Orangeburg / Bermaco', icon: '🟧', description: 'Tar-impregnated fiber pipe — highly failure-prone, post-WWII era' },
  { value: 'asbestos_cement', label: 'Asbestos Cement (AC)', icon: '🔴', description: 'Transite pipe — requires special handling and disposal protocols' },
  { value: 'cast_iron', label: 'Cast Iron', icon: '⬛', description: 'Older iron pipe — common in city mains and pre-1960s laterals' },
  { value: 'concrete', label: 'Concrete / RCP', icon: '🔘', description: 'Reinforced concrete pipe — typically found in larger mains' },
  { value: 'hdpe', label: 'HDPE', icon: '🟢', description: 'High-density polyethylene — modern trenchless-compatible pipe' },
] as const;

export const DEPTH_OPTIONS = [
  { value: 'under_4ft', label: 'Under 4 Feet', description: 'Shallow excavation — no shoring required' },
  { value: '4_to_6ft', label: '4 to 6 Feet', description: 'Moderate depth — sloping or shoring' },
  { value: '6_to_8ft', label: '6 to 8 Feet', description: 'Deep — trench box required' },
  { value: '8ft_plus', label: '8 Feet or Deeper', description: 'Very deep — engineered shoring plan required' },
] as const;

export const SHORING_REQUIREMENTS: Record<string, { label: string; detail: string; osha: string }> = {
  under_4ft: {
    label: 'No shoring required',
    detail: 'Excavation under 4 feet generally does not require shoring per OSHA standards, but inspect soil conditions.',
    osha: 'OSHA 29 CFR 1926.652 — Type C soil, under 4 ft exempt if no surcharge loads',
  },
  '4_to_6ft': {
    label: 'Sloping or trench box required',
    detail: 'Must slope walls at 1.5H:1V for Type C soil, or use a trench box / timber shoring system.',
    osha: 'OSHA 29 CFR 1926.652 — Appendix B (sloping) or Appendix D (trench shield)',
  },
  '6_to_8ft': {
    label: 'Trench box or timber shoring required',
    detail: 'OSHA-compliant trench shield (box) or engineered timber shoring required. Daily inspection by competent person required.',
    osha: 'OSHA 29 CFR 1926.651 & 1926.652 — Competent person inspection before each shift',
  },
  '8ft_plus': {
    label: 'Engineered shoring plan — PE stamp required',
    detail: 'A registered Professional Engineer must design and stamp a shoring plan. Trench box with extensions or steel sheet piling typical.',
    osha: 'OSHA 29 CFR 1926.652(b)(1)(iii) — PE-designed system required above 20 ft',
  },
};

export const INDOOR_PLUMBING_OPTIONS = [
  {
    value: 'not_affected',
    label: 'No — No Interior Plumbing Affected',
    icon: '✅',
    description: 'This scope of work does not touch or interrupt any indoor water or sewer lines',
  },
  {
    value: 'modifying_existing',
    label: 'Yes — Modifying Existing Fixtures or Lines',
    icon: '🔧',
    description: 'Relocating, replacing, or rerouting existing indoor supply or drain lines',
  },
  {
    value: 'adding_fixtures',
    label: 'Yes — Adding New Fixtures or Lines',
    icon: '🚿',
    description: 'Installing new sinks, toilets, drains, hose bibs, or supply lines',
  },
  {
    value: 'emergency_repair',
    label: 'Emergency — Repairing an Active Leak or Failure',
    icon: '🚨',
    description: 'Emergency repair to an interior supply line, drain, or fixture',
  },
] as const;

export const ASPHALT_REPAIR_OPTIONS = [
  {
    value: 'self_perform',
    label: 'Yes — We Will Handle All Asphalt & Concrete Repair',
    icon: '✅',
    description: 'Your company will perform all necessary pavement restoration in-house',
  },
  {
    value: 'subcontract',
    label: 'No — We Will Subcontract Paving Repair',
    icon: '🤝',
    description: 'A separate paving contractor will handle asphalt and concrete restoration',
  },
] as const;

export const ASPHALT_CUT_OPTIONS = [
  {
    value: 'none',
    label: 'No — No Asphalt Cutting Required',
    icon: '✅',
    description: 'Work does not cut into any public right-of-way pavement',
  },
  {
    value: 'small',
    label: 'Small Opening — Under 20 Sq Ft',
    icon: '📍',
    description: 'Approx. 2 ft wide × up to 10 ft long — typical service tap or connection point',
  },
  {
    value: 'medium',
    label: 'Medium Opening — 20 to 50 Sq Ft',
    icon: '🔧',
    description: 'Approx. 2–3 ft wide × 10–25 ft long — point repair or short section replacement',
  },
  {
    value: 'large',
    label: 'Large Opening — 50 to 150 Sq Ft',
    icon: '⛏️',
    description: 'Approx. 3–4 ft wide × 25–75 ft long — full section or lateral replacement',
  },
  {
    value: 'major',
    label: 'Major Cut — Over 150 Sq Ft',
    icon: '🚧',
    description: 'Full lane or multi-lane excavation — main replacement or large emergency repair',
  },
] as const;

// Square footage ranges and per-sqft cost estimates for each cut size (NH rates)
export const ASPHALT_CUT_SQFT: Record<string, { low: number; high: number; label: string; baseCostLow: number; baseCostHigh: number; surfaceCostLow: number; surfaceCostHigh: number }> = {
  small:  { low: 5,   high: 20,  label: 'Under 20 sq ft',   baseCostLow: 3, baseCostHigh: 5, surfaceCostLow: 5, surfaceCostHigh: 9 },
  medium: { low: 20,  high: 50,  label: '20–50 sq ft',      baseCostLow: 3, baseCostHigh: 5, surfaceCostLow: 5, surfaceCostHigh: 9 },
  large:  { low: 50,  high: 150, label: '50–150 sq ft',     baseCostLow: 3, baseCostHigh: 5, surfaceCostLow: 5, surfaceCostHigh: 9 },
  major:  { low: 150, high: 350, label: '150–350+ sq ft',   baseCostLow: 3, baseCostHigh: 5, surfaceCostLow: 5, surfaceCostHigh: 9 },
};

export const FREE_TIER_LIMIT = 3;
export const SUBSCRIPTION_PRICE = 19;
