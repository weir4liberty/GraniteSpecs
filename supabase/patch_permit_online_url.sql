-- Migration: add permit_online_url to towns
-- Run in Supabase SQL editor

alter table towns add column if not exists permit_online_url text;

-- Set URLs once you have confirmed them, e.g.:
-- update towns set permit_online_url = 'https://...' where town_name = 'Nashua' and county = 'Hillsborough';
-- update towns set permit_online_url = 'https://...' where town_name = 'Manchester' and county = 'Hillsborough';
-- update towns set permit_online_url = 'https://...' where town_name = 'Concord' and county = 'Merrimack';
