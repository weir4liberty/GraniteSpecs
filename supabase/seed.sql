-- GraniteSpecs Seed Data
-- Manchester, Nashua, Concord NH
-- Run this AFTER schema.sql

-- ============================================================
-- NHDOT DISTRICTS
-- ============================================================
insert into nhdot_districts (district_number, hq_city, office_address, phone, email, counties_covered)
values
  (1, 'Lancaster', '107 Airport Road, Lancaster, NH 03584', '(603) 788-4631', 'district1@dot.nh.gov',
   ARRAY['Coos', 'Grafton']),
  (2, 'Plymouth', '62 Cottage Street, Plymouth, NH 03264', '(603) 536-3968', 'district2@dot.nh.gov',
   ARRAY['Carroll', 'Grafton']),
  (3, 'Concord', '122 Edge Hill Road, Concord, NH 03301', '(603) 271-3734', 'district3@dot.nh.gov',
   ARRAY['Merrimack', 'Sullivan']),
  (4, 'Swanzey', '609 Marlboro Road, Swanzey, NH 03446', '(603) 352-4550', 'district4@dot.nh.gov',
   ARRAY['Cheshire', 'Belknap']),
  (5, 'Derry', '77 Regional Drive, Concord, NH 03301', '(603) 485-9526', 'district5@dot.nh.gov',
   ARRAY['Hillsborough', 'Rockingham', 'Strafford'])
on conflict (district_number) do nothing;

-- ============================================================
-- TOWNS
-- ============================================================

-- Manchester (Hillsborough County, District 5)
insert into towns (
  town_name, county, nhdot_district_id,
  dpw_name, dpw_phone, dpw_email,
  inspector_name, inspector_phone, inspector_email,
  permit_excavation_cost, permit_road_opening_cost, permit_sewer_cost,
  permit_online_url,
  has_municipal_sewer, has_municipal_water,
  sewer_district_name, water_district_name,
  owns_row_utilities,
  cutback_inches, saw_cut_required, infrared_required,
  base_course_spec, surface_course_spec,
  temp_patch_max_days, town_does_final_paving,
  asphalt_cost_low, asphalt_cost_high,
  traffic_detail_required, traffic_min_officers,
  notes, last_verified_date, verified_by
)
select
  'Manchester', 'Hillsborough',
  (select id from nhdot_districts where district_number = 5),
  'Michael Rousseau, PE — DPW Director', '(603) 624-6455', 'dpw@manchesternh.gov',
  'Tom Belanger — Field Inspector', '(603) 624-6455 x2', 'tbelanger@manchesternh.gov',
  125.00, 250.00, 175.00,
  null,
  true, true,
  'Manchester Wastewater Treatment', 'Manchester Water Works',
  true,
  18, true, true,
  '4" compacted gravel base, 2.5" Type B dense graded base course HMA',
  '1.5" Type B fine graded surface course HMA, match existing grade',
  14, false,
  85.00, 145.00,
  true, 1,
  'Manchester requires a pre-construction meeting for all road openings >50 LF. Emergency work requires same-day phone authorization from DPW on-call. As-built drawings required within 30 days of completion. All work in the city right-of-way must be conducted by a licensed contractor. Moratorium restrictions apply to roads paved within 5 years.',
  '2024-11-15', 'GraniteSpecs Admin'
where not exists (
  select 1 from towns where town_name = 'Manchester' and county = 'Hillsborough'
);

-- Nashua (Hillsborough County, District 5)
insert into towns (
  town_name, county, nhdot_district_id,
  dpw_name, dpw_phone, dpw_email,
  inspector_name, inspector_phone, inspector_email,
  permit_excavation_cost, permit_road_opening_cost, permit_sewer_cost,
  permit_online_url,
  has_municipal_sewer, has_municipal_water,
  sewer_district_name, water_district_name,
  owns_row_utilities,
  cutback_inches, saw_cut_required, infrared_required,
  base_course_spec, surface_course_spec,
  temp_patch_max_days, town_does_final_paving,
  asphalt_cost_low, asphalt_cost_high,
  traffic_detail_required, traffic_min_officers,
  notes, last_verified_date, verified_by
)
select
  'Nashua', 'Hillsborough',
  (select id from nhdot_districts where district_number = 5),
  'James Donchess — DPW Director', '(603) 589-3100', 'dpw@nashuanh.gov',
  'Kevin Sullivan — Chief Inspector', '(603) 589-3120', 'ksullivan@nashuanh.gov',
  100.00, 600.00, 150.00,
  null,
  true, true,
  'Nashua Regional Airport Sewer District', 'Pennichuck Water Works',
  true,
  12, true, false,
  '3" compacted crushed gravel base, 2" Type B HMA base course',
  '1.5" Type B HMA surface course, flush with existing pavement',
  21, false,
  75.00, 130.00,
  false, 0,
  'Nashua requires excavation permits 5 business days in advance for non-emergency work. Inspections must be called in 24 hours before start. Night work (10pm-6am) requires a special noise variance from the City. Pennichuck Water Works (private) maintains water distribution — contact them separately at (603) 882-5191 for water line cuts. For sewer work, contractors are not permitted to open-cut within the paved roadway — excavation is restricted to the edge of road and right-of-way. Sewer work within the pavement must be performed by City forces; $600 road opening fee applies.',
  '2024-10-20', 'GraniteSpecs Admin'
where not exists (
  select 1 from towns where town_name = 'Nashua' and county = 'Hillsborough'
);

-- Concord (Merrimack County, District 3)
insert into towns (
  town_name, county, nhdot_district_id,
  dpw_name, dpw_phone, dpw_email,
  inspector_name, inspector_phone, inspector_email,
  permit_excavation_cost, permit_road_opening_cost, permit_sewer_cost,
  permit_online_url,
  has_municipal_sewer, has_municipal_water,
  sewer_district_name, water_district_name,
  owns_row_utilities,
  cutback_inches, saw_cut_required, infrared_required,
  base_course_spec, surface_course_spec,
  temp_patch_max_days, town_does_final_paving,
  asphalt_cost_low, asphalt_cost_high,
  traffic_detail_required, traffic_min_officers,
  notes, last_verified_date, verified_by
)
select
  'Concord', 'Merrimack',
  (select id from nhdot_districts where district_number = 3),
  'Edward Roberge — Public Works Director', '(603) 225-8690', 'publicworks@concordnh.gov',
  'Paul Dufresne — Infrastructure Inspector', '(603) 225-8690 x3', 'pdufresne@concordnh.gov',
  75.00, 200.00, 125.00,
  null,
  true, true,
  'City of Concord Wastewater', 'City of Concord Water Division',
  true,
  12, true, false,
  '6" gravel base (NH DOT Type A), 2" HMA base course (Type 304)',
  '1.5" HMA surface course (Type 301), infill and flush to existing surface',
  30, true,
  65.00, 115.00,
  false, 0,
  'Concord performs final pavement restoration — contractor pays the City rate of $8.50/SF for surface course plus $6.00/SF for base course. Concord State House Plaza district has special requirements — all work requires DPW Director approval. City maintains a 4-year pavement moratorium on all resurfaced streets. Emergency authorization: (603) 225-8690 after hours.',
  '2024-12-01', 'GraniteSpecs Admin'
where not exists (
  select 1 from towns where town_name = 'Concord' and county = 'Merrimack'
);

-- ============================================================
-- SAMPLE ROADS
-- ============================================================
insert into roads (road_name, route_number, town_id, nhdot_district_id, jurisdiction, moratorium_active, moratorium_expiry_date, moratorium_fee_per_sqft, municipal_sewer_available, municipal_water_available)
select
  'Elm Street', null,
  (select id from towns where town_name = 'Manchester'),
  null, 'town', true, '2026-09-01', 22.50, true, true
where not exists (
  select 1 from roads r join towns t on r.town_id = t.id
  where r.road_name = 'Elm Street' and t.town_name = 'Manchester'
);

insert into roads (road_name, route_number, town_id, nhdot_district_id, jurisdiction, moratorium_active, moratorium_expiry_date, moratorium_fee_per_sqft, municipal_sewer_available, municipal_water_available)
select
  'Hooksett Road', 'NH-28',
  (select id from towns where town_name = 'Manchester'),
  (select id from nhdot_districts where district_number = 5),
  'state', false, null, null, true, true
where not exists (
  select 1 from roads r join towns t on r.town_id = t.id
  where r.road_name = 'Hooksett Road' and t.town_name = 'Manchester'
);

insert into roads (road_name, route_number, town_id, nhdot_district_id, jurisdiction, moratorium_active, moratorium_fee_per_sqft, municipal_sewer_available, municipal_water_available)
select
  'Main Street', null,
  (select id from towns where town_name = 'Nashua'),
  null, 'town', false, null, true, true
where not exists (
  select 1 from roads r join towns t on r.town_id = t.id
  where r.road_name = 'Main Street' and t.town_name = 'Nashua'
);

insert into roads (road_name, route_number, town_id, nhdot_district_id, jurisdiction, moratorium_active, moratorium_expiry_date, moratorium_fee_per_sqft, municipal_sewer_available, municipal_water_available)
select
  'North Main Street', 'US-3',
  (select id from towns where town_name = 'Concord'),
  (select id from nhdot_districts where district_number = 3),
  'state', false, null, null, true, true
where not exists (
  select 1 from roads r join towns t on r.town_id = t.id
  where r.road_name = 'North Main Street' and t.town_name = 'Concord'
);

-- ============================================================
-- REPAIR METHOD PERMISSIONS — MANCHESTER
-- ============================================================
insert into repair_method_permissions (
  town_id, repair_method, permission_status, conditions, required_standards,
  cctv_required_before, cctv_required_after
)
select
  (select id from towns where town_name = 'Manchester'),
  'cipp', 'allowed',
  'Contractor must submit materials submittals and installer certifications 10 days before installation. Felt liner must meet ASTM F1216. Curing method must be approved by DPW.',
  'ASTM F1216 — felt liner minimum standard. Pre-lining CCTV inspection required.',
  true, true
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'cipp' and t.town_name = 'Manchester'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, conditions, required_standards)
select
  (select id from towns where town_name = 'Manchester'),
  'pipe_burst', 'conditional',
  'Contractor is responsible for confirming depths and directionality of all adjacent underground utilities prior to pipe bursting. If sewer pipeline is believed to cross or run parallel to other utilities, a utility conflict assessment must be completed before work begins.',
  'Manchester Standard Specifications — pipe burst head must not exceed 1.5x nominal pipe diameter expansion. Pre-burst CCTV required to confirm pipe condition and identify utility crossings.'
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'pipe_burst' and t.town_name = 'Manchester'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, required_standards)
select
  (select id from towns where town_name = 'Manchester'),
  'open_cut', 'allowed',
  'Manchester Standard Specifications for Excavation and Backfill, Section 3.2'
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'open_cut' and t.town_name = 'Manchester'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, conditions, cctv_required_after)
select
  (select id from towns where town_name = 'Manchester'),
  'point_repair', 'conditional',
  'Point repairs must be approved by DPW inspector before work begins. Maximum repair length is 10 LF. Any repair >10 LF must use full open-cut method.',
  true
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'point_repair' and t.town_name = 'Manchester'
);

-- ============================================================
-- REPAIR METHOD PERMISSIONS — NASHUA
-- ============================================================
insert into repair_method_permissions (town_id, repair_method, permission_status, required_standards, cctv_required_before, cctv_required_after)
select
  (select id from towns where town_name = 'Nashua'),
  'cipp', 'allowed',
  'ASTM F1216 for felt liner or ASTM F2019 for glass fiber. Pre-lining CCTV inspection required.',
  true, true
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'cipp' and t.town_name = 'Nashua'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, conditions, pre_approval_required, pre_approval_days)
select
  (select id from towns where town_name = 'Nashua'),
  'pipe_burst', 'conditional',
  'Pipe bursting allowed for sizes 4"-10" only.',
  true, 15
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'pipe_burst' and t.town_name = 'Nashua'
);

insert into repair_method_permissions (town_id, repair_method, permission_status)
select (select id from towns where town_name = 'Nashua'), 'open_cut', 'allowed'
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'open_cut' and t.town_name = 'Nashua'
);

insert into repair_method_permissions (town_id, repair_method, permission_status)
select (select id from towns where town_name = 'Nashua'), 'point_repair', 'allowed'
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'point_repair' and t.town_name = 'Nashua'
);

-- ============================================================
-- REPAIR METHOD PERMISSIONS — CONCORD
-- ============================================================
insert into repair_method_permissions (town_id, repair_method, permission_status, required_standards, cctv_required_before, cctv_required_after, method_approval_fee)
select
  (select id from towns where town_name = 'Concord'),
  'cipp', 'allowed',
  'City of Concord Sewer Division Standard Specs Section 02730.',
  true, true, 75.00
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'cipp' and t.town_name = 'Concord'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, conditions)
select
  (select id from towns where town_name = 'Concord'),
  'pipe_burst', 'conditional',
  'Pipe bursting is permitted up to the edge of the public right-of-way only. Contractors are not permitted to pipe burst within the street ROW. If the sewer pipeline crosses or runs parallel to other utilities, contractor must confirm depths and directionality of all adjacent utilities prior to work beginning.'
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'pipe_burst' and t.town_name = 'Concord'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, cctv_required_before, cctv_required_after)
select (select id from towns where town_name = 'Concord'), 'open_cut', 'allowed', true, true
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'open_cut' and t.town_name = 'Concord'
);

insert into repair_method_permissions (town_id, repair_method, permission_status, conditions, cctv_required_before, cctv_required_after)
select
  (select id from towns where town_name = 'Concord'),
  'point_repair', 'conditional',
  'Pre-approval from Sewer Division required. Submit pre-construction video footage for review. Maximum 8 LF per point repair — longer defects require open cut or CIPP.',
  true, true
where not exists (
  select 1 from repair_method_permissions rp join towns t on rp.town_id = t.id
  where rp.repair_method = 'point_repair' and t.town_name = 'Concord'
);

-- ============================================================
-- MUNICIPAL ANOMALIES — MANCHESTER
-- ============================================================
insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Manchester'),
  'Pavement Moratorium', 'red',
  'Active 5-Year Pavement Moratorium — Multiple Streets',
  'Manchester enforces a 5-year moratorium on roads resurfaced after 2021. Cutting into a moratoriumed road triggers a $22.50/SF penalty fee on top of all permit costs. The moratorium zone list is updated quarterly — always verify with DPW before mobilizing.',
  false, false, true, false,
  2500.00, 'Manchester DPW — Pavement Division', '(603) 624-6455', '2024-11-15'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Manchester' and a.title like '%Moratorium%'
);

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Manchester'),
  'Pipe Burst Restriction', 'orange',
  'Pipe Bursting NOT Permitted in Manchester',
  'Manchester DPW has banned pipe bursting citywide due to dense utility corridors and documented utility strikes during past projects. Any contractor proposing pipe burst must obtain a written variance — a process that typically takes 30+ days and is rarely approved.',
  false, true, false, false,
  500.00, 'Manchester DPW Engineering', '(603) 624-6455', '2024-11-15'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Manchester' and a.title like '%Pipe Burst%'
);

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_savings, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Manchester'),
  'Utility Rebate Program', 'blue',
  'Manchester Water Works Meter Upgrade Rebate Available',
  'Manchester Water Works offers a $150 rebate for meter upgrades performed during open-trench service lateral work. Rebate must be applied for before work starts. Contact Manchester Water Works directly — separate from DPW permit process.',
  true, false, false, true,
  150.00, 'Manchester Water Works', '(603) 669-8134', '2024-09-01'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Manchester' and a.title like '%Rebate%'
);

-- ============================================================
-- MUNICIPAL ANOMALIES — NASHUA
-- ============================================================
insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Nashua'),
  'Water Main Ownership', 'orange',
  'Pennichuck Water Works — Not City-Owned',
  'Water distribution in Nashua is owned and operated by Pennichuck Water Works, a private utility — NOT the City of Nashua DPW. All water main cuts, service connections, and valve shutoffs must be coordinated with Pennichuck separately. Pennichuck has its own permit fees, inspection process, and material standards.',
  true, false, true, true,
  350.00, 'Pennichuck Water Works', '(603) 882-5191', '2024-10-20'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Nashua' and a.title like '%Pennichuck%'
);

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Nashua'),
  'Night Work Restriction', 'orange',
  'Night Work Requires Noise Variance Permit',
  'Nashua City ordinance prohibits construction noise between 10pm and 6am without a Noise Variance Permit from the City Clerk. The permit takes 5–7 business days and costs $50. Emergency repairs are exempt but must be documented.',
  true, true, true, true,
  50.00, 'Nashua City Clerk', '(603) 589-3010', '2024-10-20'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Nashua' and a.title like '%Night Work%'
);

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Nashua'),
  'Roadway Dig Restriction', 'orange',
  'Contractors May Not Open-Cut Within Nashua Roadway',
  'Nashua does not permit contractors to open-cut within the paved roadway surface for sewer work. Excavation is restricted to the edge of road and right-of-way only. Any sewer work requiring a cut within the pavement must be performed by City forces. A $600 road opening fee applies. Coordinate directly with Nashua DPW before mobilizing.',
  false, true, true, false,
  600.00, 'Nashua DPW', '(603) 589-3100', '2024-10-20'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Nashua' and a.title like '%Open-Cut Within Nashua Roadway%'
);

-- ============================================================
-- MUNICIPAL ANOMALIES — CONCORD
-- ============================================================

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Concord'),
  'State Capitol Zone', 'red',
  'State House Plaza District — DPW Director Approval Required',
  'Any excavation within 500 feet of the NH State House (bounded by N. Main, Pleasant, Park, and School Streets) requires written approval from the DPW Director in addition to standard permits. Submit request 15 business days in advance. Additional coordination with State Police and Capitol Security may be required.',
  true, true, true, true,
  750.00, 'Edward Roberge, DPW Director', '(603) 225-8690', '2024-12-01'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Concord' and a.title like '%State House%'
);

insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_savings, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Concord'),
  'CCTV Inspection Required', 'blue',
  'Pre & Post Video Inspection Required for All Sewer Work',
  'Concord requires a video inspection of the existing sewer line before work begins and a post-construction video inspection upon completion. Standard video footage is acceptable — NASSCO PACP certification is not required. Submit pre-construction footage with your permit application. Post-construction video must be submitted to Concord Sewer Division before final sign-off.',
  false, true, false, false,
  null, 'Paul Dufresne — Concord Sewer Division', '(603) 225-8690 x3', '2024-12-01'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Concord' and a.anomaly_type like '%CCTV%'
);
