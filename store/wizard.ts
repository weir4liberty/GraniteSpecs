'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  UtilityType, RepairMethod, WorkLocation,
  RoadType, WorkType, PipeSize, ExcavationDepth,
  NeighborProperty, DigSafeStatus, IndoorPlumbing, AsphaltCut, PipeMaterial, AsphaltRepair, PropertyType,
} from '@/types';

interface WizardStore {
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
  requiresExcavation: boolean | null;
  neighborProperty: NeighborProperty | null;
  digSafeStatus: DigSafeStatus | null;
  pipeMaterial: PipeMaterial | null;
  asphaltRepair: AsphaltRepair | null;
  indoorPlumbing: IndoorPlumbing | null;
  asphaltCut: AsphaltCut | null;
  fixtures: string | null;
  propertyType: PropertyType | null;
  currentStep: number;

  setCounty: (county: string) => void;
  setTown: (town: string, townId: string) => void;
  setUtilityType: (v: UtilityType) => void;
  setRepairMethod: (v: RepairMethod) => void;
  setWorkLocation: (v: WorkLocation) => void;
  setRoadType: (v: RoadType) => void;
  setNeighborProperty: (v: NeighborProperty) => void;
  setWorkType: (v: WorkType) => void;
  setPipeSize: (v: PipeSize) => void;
  setDepth: (v: ExcavationDepth) => void;
  setRequiresExcavation: (v: boolean) => void;
  setDigSafeStatus: (v: DigSafeStatus) => void;
  setPipeMaterial: (v: PipeMaterial) => void;
  setAsphaltRepair: (v: AsphaltRepair) => void;
  setIndoorPlumbing: (v: IndoorPlumbing) => void;
  setAsphaltCut: (v: AsphaltCut) => void;
  setFixtures: (v: string) => void;
  setPropertyType: (v: PropertyType) => void;
  setStep: (step: number) => void;
  reset: () => void;
}

const initialState = {
  county: null,
  town: null,
  townId: null,
  utilityType: null,
  repairMethod: null,
  workLocation: null,
  roadType: null,
  workType: null,
  pipeSize: null,
  depth: null,
  requiresExcavation: null,
  neighborProperty: null,
  digSafeStatus: null,
  pipeMaterial: null,
  asphaltRepair: null,
  indoorPlumbing: null,
  asphaltCut: null,
  fixtures: null,
  propertyType: null,
  currentStep: 0,
};

export const useWizardStore = create<WizardStore>()(
  persist(
    (set) => ({
      ...initialState,

      setCounty: (county) => set({ county, town: null, townId: null, currentStep: 1 }),
      setTown: (town, townId) => set({ town, townId, currentStep: 2 }),
      setUtilityType: (utilityType) =>
        set({ utilityType, repairMethod: null, currentStep: 3 }),
      setRepairMethod: (repairMethod) => set({ repairMethod, currentStep: 4 }),
      setWorkLocation: (workLocation) =>
        set({ workLocation, roadType: null, currentStep: 5 }),
      setRoadType: (roadType) => set({ roadType, currentStep: 6 }),
      setNeighborProperty: (neighborProperty) => set({ neighborProperty, currentStep: 7 }),
      setWorkType: (workType) => set({ workType, currentStep: 8 }),
      setPipeSize: (pipeSize) => set({ pipeSize, currentStep: 9 }),
      setDepth: (depth) => set({ depth, currentStep: 10 }),
      setRequiresExcavation: (requiresExcavation) => set({ requiresExcavation }),
      setDigSafeStatus: (digSafeStatus) => set({ digSafeStatus, currentStep: 11 }),
      setPipeMaterial: (pipeMaterial) => set({ pipeMaterial, currentStep: 13 }),
      setAsphaltRepair: (asphaltRepair) => set({ asphaltRepair, currentStep: 14 }),
      setIndoorPlumbing: (indoorPlumbing) => set({ indoorPlumbing }),
      setAsphaltCut: (asphaltCut) => set({ asphaltCut, currentStep: 13 }),
      setFixtures: (fixtures) => set({ fixtures }),
      setPropertyType: (propertyType) => set({ propertyType }),
      setStep: (currentStep) => set({ currentStep }),
      reset: () => set(initialState),
    }),
    { name: 'granitespecs-wizard' }
  )
);

// Step index map:
// 0  = county
// 1  = town
// 17 = propertyType
// 2  = utility
// 3  = repairMethod       (sewer only)
// 4  = workLocation
// 5  = roadType           (roadway only)
// 6  = neighborProperty
// 7  = workType
// 8  = pipeSize
// 15 = requiresExcavation (always asked — user knows their own scope)
// 9  = depth              (excavation only)
// 10 = digSafe            (excavation only)
// 11 = indoorPlumbing
// 16 = fixtures           (when plumbing IS affected)
// 12 = asphaltCut         (excavation only)
// 13 = pipeMaterial       (water or sewer only)
// 14 = asphaltRepair      (roadway + excavation only)

// Pipe burst always requires excavation — skip the question, always include excavation steps
const ALWAYS_EXCAVATES = ['pipe_burst'];

export function getStepFlow(
  utilityType: string | null,
  workLocation: string | null,
  requiresExcavation: boolean | null = null,
  indoorPlumbing: string | null = null,
  repairMethod: string | null = null,
): number[] {
  const alwaysExcavates = repairMethod != null && ALWAYS_EXCAVATES.includes(repairMethod);
  // noExcavation: only when user explicitly said no AND method doesn't force it
  const noExcavation = !alwaysExcavates && requiresExcavation === false;

  const steps = [0, 1, 17, 2];
  if (utilityType === 'water' || utilityType === 'sewer') steps.push(13); // pipe material
  if (utilityType === 'sewer') steps.push(3); // repair method
  steps.push(4); // work location
  if (workLocation === 'roadway') steps.push(5); // road type
  steps.push(6, 7, 8); // neighbor property, work type, pipe size
  if (!alwaysExcavates) steps.push(15); // ask only when method doesn't already determine it
  if (!noExcavation) {
    steps.push(9, 10); // depth, dig safe
  }
  steps.push(11); // indoor plumbing (always)
  if (indoorPlumbing && indoorPlumbing !== 'not_affected') {
    steps.push(16); // fixture type + count
  }
  if (!noExcavation) {
    steps.push(12); // asphalt cut size
    if (workLocation === 'roadway') steps.push(14); // asphalt repair responsibility
  }
  return steps;
}

export function getStepPosition(
  currentStep: number,
  utilityType: string | null,
  workLocation: string | null,
  requiresExcavation: boolean | null = null,
  indoorPlumbing: string | null = null,
  repairMethod: string | null = null,
): { position: number; total: number } {
  const flow = getStepFlow(utilityType, workLocation, requiresExcavation, indoorPlumbing, repairMethod);
  const position = flow.indexOf(currentStep);
  return {
    position: position === -1 ? 0 : position,
    total: flow.length,
  };
}

export function getNextStep(
  currentStep: number,
  utilityType: string | null,
  workLocation: string | null,
  requiresExcavation: boolean | null = null,
  indoorPlumbing: string | null = null,
  repairMethod: string | null = null,
): number | null {
  const flow = getStepFlow(utilityType, workLocation, requiresExcavation, indoorPlumbing, repairMethod);
  const idx = flow.indexOf(currentStep);
  if (idx === -1 || idx === flow.length - 1) return null;
  return flow[idx + 1];
}

export function getPrevStep(
  currentStep: number,
  utilityType: string | null,
  workLocation: string | null,
  requiresExcavation: boolean | null = null,
  indoorPlumbing: string | null = null,
  repairMethod: string | null = null,
): number | null {
  const flow = getStepFlow(utilityType, workLocation, requiresExcavation, indoorPlumbing, repairMethod);
  const idx = flow.indexOf(currentStep);
  if (idx <= 0) return null;
  return flow[idx - 1];
}
