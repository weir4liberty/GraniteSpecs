-- Add cell phone columns to towns table
alter table towns add column if not exists dpw_cell_phone text;
alter table towns add column if not exists inspector_cell_phone text;

-- Add DPW/Town Hall website column
alter table towns add column if not exists dpw_website text;

-- Add cell_phone to town_contacts
alter table town_contacts add column if not exists cell_phone text;

-- Fix Hanover municipal utility flags and primary DPW contact (Jim Cray)
update towns
set has_municipal_water = true,
    has_municipal_sewer = true,
    dpw_name         = 'Jim Cray',
    dpw_title        = 'Highway & Utilities Superintendent',
    dpw_direct_phone = '(603) 640-3385',
    dpw_cell_phone   = '(603) 727-6045'
where town_name = 'Hanover' and county = 'Grafton';

-- Add Christina Hall as additional Hanover contact (upsert via delete+insert pattern)
-- Step 1: remove any existing Christina Hall entry for Hanover to avoid duplicates
delete from town_contacts
where town_id = (select id from towns where town_name = 'Hanover' and county = 'Grafton')
  and name = 'Christina Hall';

-- Step 2: insert her record (cell only — no office line known)
insert into town_contacts (town_id, department, name, title, phone, cell_phone, email, sort_order)
select id, 'DPW / Highway', 'Christina Hall', 'Deputy Director of Engineering & Utilities', null, '(603) 266-8802', null, 1
from towns
where town_name = 'Hanover' and county = 'Grafton';

-- Clear business-card text from Hanover notes field (it belongs in contacts, not notes)
update towns
set notes = null
where town_name = 'Hanover' and county = 'Grafton'
  and notes ilike '%business card%';
