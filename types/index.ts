export type UtilityType = 'water' | 'sewer' | 'storm' | 'lateral';
export type RepairMethod = 'cipp' | 'pipe_burst' | 'open_cut' | 'point_repair';
export type WorkLocation = 'yard' | 'roadway' | 'inside_home';
export type NeighborProperty = 'no' | 'yes_easement' | 'yes_no_easement' | 'unknown';
export type DigSafeStatus = 'no_digging' | 'called_and_clear' | 'called_waiting' | 'not_called' | 'emergency';
export type IndoorPlumbing = 'not_affected' | 'modifying_existing' | 'adding_fixtures' | 'emergency_repair';
export type RoadType = 'residential' | 'collector' | 'state_highway';
export type WorkType = 'new_install' | 'replace' | 'emergency' | 'service_tiein';
export type PipeSize =
  | '4in' | '6in' | '8in' | '10in' | '12in_plus'
  | '0.5in' | '0.75in' | '1in' | '1.25in' | '1.5in' | '2in' | '2in_plus';
export type ExcavationDepth = 'under_4ft' | '4_to_6ft' | '6_to_8ft' | '8ft_plus';
export type AsphaltCut = 'none' | 'small' | 'medium' | 'large' | 'major';
export type AsphaltRepair = 'self_perform' | 'subcontract';
export type PropertyType = 'residential' | 'commercial';

export type PipeMaterial =
  | 'unknown'
  | 'copper' | 'pex' | 'galvanized_steel' | 'cpvc' | 'lead' | 'polyethylene'
  | 'pvc' | 'clay' | 'orangeburg' | 'asbestos_cement' | 'cast_iron' | 'concrete' | 'hdpe';

export interface WizardState {
  county: string | null;
  town: string | null;
  townId: string | null;
  utilityType: UtilityType | null;
  repairMethod: RepairMethod | null;
  workLocation: WorkLocation | null;
  roadType: RoadType | null;
  workType: WorkType | null;
  pipeSize: PipeSize | null;
  depth: ExcavationDepth | null;
  currentStep: number;
}

export interface Town {
  id: string;
  town_name: string;
  county: string;
  nhdot_district_id: string | null;
  dpw_name: string | null;
  dpw_title: string | null;
  dpw_phone: string | null;
  dpw_direct_phone: string | null;
  dpw_cell_phone: string | null;
  dpw_email: string | null;
  dpw_website: string | null;
  inspector_name: string | null;
  inspector_title: string | null;
  inspector_phone: string | null;
  inspector_cell_phone: string | null;
  inspector_email: string | null;
  permit_excavation_cost: number | null;
  permit_road_opening_cost: number | null;
  permit_sewer_cost: number | null;
  permit_online_url: string | null;
  has_municipal_sewer: boolean;
  has_municipal_water: boolean;
  sewer_district_name: string | null;
  water_district_name: string | null;
  owns_row_utilities: boolean;
  cutback_inches: number | null;
  saw_cut_required: boolean;
  infrared_required: boolean;
  base_course_spec: string | null;
  surface_course_spec: string | null;
  temp_patch_max_days: number | null;
  town_does_final_paving: boolean;
  asphalt_cost_low: number | null;
  asphalt_cost_high: number | null;
  traffic_detail_required: boolean;
  traffic_min_officers: number | null;
  notes: string | null;
  last_verified_date: string | null;
  verified_by: string | null;
}

export interface TownPermit {
  id: string;
  town_id: string;
  permit_type: string;
  cost: number | null;
  cost_unit: string;
  notes: string | null;
  sort_order: number;
}

export interface TownContact {
  id: string;
  town_id: string;
  department: string;
  name: string | null;
  title: string | null;
  phone: string | null;
  cell_phone: string | null;
  email: string | null;
  sort_order: number;
}

export interface NHDOTDistrict {
  id: string;
  district_number: number;
  hq_city: string;
  office_address: string;
  phone: string;
  email: string;
  counties_covered: string[];
}

export interface Road {
  id: string;
  road_name: string;
  route_number: string | null;
  town_id: string;
  nhdot_district_id: string | null;
  jurisdiction: 'town' | 'state';
  moratorium_active: boolean;
  moratorium_expiry_date: string | null;
  moratorium_fee_per_sqft: number | null;
  municipal_sewer_available: boolean;
  municipal_water_available: boolean;
}

export interface RepairMethodPermission {
  id: string;
  town_id: string;
  repair_method: string;
  permission_status: 'allowed' | 'denied' | 'conditional';
  denial_reason: string | null;
  conditions: string | null;
  required_standards: string | null;
  pre_approval_required: boolean;
  pre_approval_days: number | null;
  cctv_required_before: boolean;
  cctv_required_after: boolean;
  method_approval_fee: number | null;
}

export interface MunicipalAnomaly {
  id: string;
  town_id: string;
  anomaly_type: string;
  alert_level: 'red' | 'orange' | 'blue';
  title: string;
  description: string;
  applies_to_water: boolean;
  applies_to_sewer: boolean;
  applies_to_roadway: boolean;
  applies_to_yard: boolean;
  potential_savings: number | null;
  potential_extra_cost: number | null;
  contact_name: string | null;
  contact_phone: string | null;
  verified_date: string | null;
}

export interface Profile {
  id: string;
  email: string | null;
  role: 'user' | 'admin';
  subscription_status: 'free' | 'active' | 'cancelled' | 'past_due';
  subscription_end_date: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  towns_accessed: string[];
}

export interface ResultsData {
  town: Town;
  district: NHDOTDistrict | null;
  anomalies: MunicipalAnomaly[];
  repairPermission: RepairMethodPermission | null;
  shoringRequirements: string;
  inspectionSteps: string[];
  trenchSpecs: string;
}
