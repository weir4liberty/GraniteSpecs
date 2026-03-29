-- Patch: Nashua roadway fee + contractor dig restriction
-- Run in Supabase SQL editor

-- 1. Update road opening fee from $225 → $600 and add restriction to notes
update towns
set
  permit_road_opening_cost = 600.00,
  notes = 'Nashua requires excavation permits 5 business days in advance for non-emergency work. Inspections must be called in 24 hours before start. Night work (10pm-6am) requires a special noise variance from the City. Pennichuck Water Works (private) maintains water distribution — contact them separately at (603) 882-5191 for water line cuts. For sewer work, contractors are not permitted to open-cut within the paved roadway — excavation is restricted to the edge of road and right-of-way. Sewer work within the pavement must be performed by City forces; $600 road opening fee applies.',
  updated_at = now()
where town_name = 'Nashua' and county = 'Hillsborough';

-- 2. Add roadway dig restriction anomaly
insert into municipal_anomalies (
  town_id, anomaly_type, alert_level, title, description,
  applies_to_water, applies_to_sewer, applies_to_roadway, applies_to_yard,
  potential_extra_cost, contact_name, contact_phone, verified_date
)
select
  (select id from towns where town_name = 'Nashua' and county = 'Hillsborough'),
  'Roadway Dig Restriction', 'orange',
  'Contractors May Not Open-Cut Within Nashua Roadway',
  'Nashua does not permit contractors to open-cut within the paved roadway surface for sewer work. Excavation is restricted to the edge of road and right-of-way only. Any sewer work requiring a cut within the pavement must be performed by City forces. A $600 road opening fee applies. Coordinate directly with Nashua DPW before mobilizing.',
  false, true, true, false,
  600.00, 'Nashua DPW', '(603) 589-3100', '2024-10-20'
where not exists (
  select 1 from municipal_anomalies a join towns t on a.town_id = t.id
  where t.town_name = 'Nashua' and a.title like '%Open-Cut Within Nashua Roadway%'
);
