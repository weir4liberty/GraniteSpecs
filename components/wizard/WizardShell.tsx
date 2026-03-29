'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWizardStore, getStepFlow, getStepPosition } from '@/store/wizard';
import { ProgressBar } from './ProgressBar';
import { StepCounty } from './steps/StepCounty';
import { StepTown } from './steps/StepTown';
import { StepUtilityType } from './steps/StepUtilityType';
import { StepRepairMethod } from './steps/StepRepairMethod';
import { StepWorkLocation } from './steps/StepWorkLocation';
import { StepRoadType } from './steps/StepRoadType';
import { StepNeighborProperty } from './steps/StepNeighborProperty';
import { StepWorkType } from './steps/StepWorkType';
import { StepPipeSize } from './steps/StepPipeSize';
import { StepDepth } from './steps/StepDepth';
import { StepDigSafe } from './steps/StepDigSafe';
import { StepIndoorPlumbing } from './steps/StepIndoorPlumbing';
import { StepAsphaltCut } from './steps/StepAsphaltCut';
import { StepPipeMaterial } from './steps/StepPipeMaterial';
import { StepAsphaltRepair } from './steps/StepAsphaltRepair';
import { StepExcavationRequired } from './steps/StepExcavationRequired';
import { StepFixtures } from './steps/StepFixtures';
import { StepPropertyType } from './steps/StepPropertyType';
import type {
  UtilityType, RepairMethod, WorkLocation,
  RoadType, WorkType, PipeSize, ExcavationDepth,
  NeighborProperty, DigSafeStatus, IndoorPlumbing, AsphaltCut, PipeMaterial, AsphaltRepair, PropertyType,
} from '@/types';

const STEP_LABELS: Record<number, string> = {
  0: 'County',
  1: 'City / Town',
  2: 'Utility Type',
  3: 'Repair Method',
  4: 'Work Location',
  5: 'Road Type',
  6: 'Neighboring Property',
  7: 'Work Type',
  8: 'Pipe Size',
  9: 'Excavation Depth',
  10: 'Dig Safe Status',
  11: 'Indoor Plumbing',
  12: 'Asphalt Opening',
  13: 'Pipe Material',
  14: 'Asphalt Repair',
  15: 'Excavation Required',
  16: 'Plumbing Fixtures',
  17: 'Property Type',
};

export function WizardShell() {
  const router = useRouter();
  const store = useWizardStore();

  useEffect(() => { store.reset(); }, []);

  const flow = getStepFlow(store.utilityType, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
  const { position, total } = getStepPosition(store.currentStep, store.utilityType, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
  const displayStep = position + 1;

  function goBack() {
    const idx = flow.indexOf(store.currentStep);
    if (idx > 0) store.setStep(flow[idx - 1]);
  }

  function handleExcavationSelect(v: boolean) {
    store.setRequiresExcavation(v);
    const nextFlow = getStepFlow(store.utilityType, store.workLocation, v, store.indoorPlumbing, store.repairMethod);
    const idx = nextFlow.indexOf(15);
    if (idx !== -1 && idx < nextFlow.length - 1) setTimeout(() => advanceTo(nextFlow[idx + 1]), 300);
  }

  function advanceTo(nextStep: number) {
    store.setStep(nextStep);
  }

  function goToResults(fixturesOverride?: string) {
    const params = new URLSearchParams({
      town: store.town ?? '',
      county: store.county ?? '',
      utility: store.utilityType ?? '',
      method: store.repairMethod ?? '',
      location: store.workLocation ?? '',
      roadType: store.roadType ?? '',
      workType: store.workType ?? '',
      pipeSize: store.pipeSize ?? '',
      depth: store.depth ?? '',
      excavation: store.repairMethod === 'pipe_burst' ? 'true' : store.requiresExcavation === false ? 'false' : 'true',
      neighborProperty: store.neighborProperty ?? '',
      digSafe: store.digSafeStatus ?? '',
      indoorPlumbing: store.indoorPlumbing ?? '',
      asphaltCut: store.asphaltCut ?? '',
      pipeMaterial: store.pipeMaterial ?? '',
      asphaltRepair: store.asphaltRepair ?? '',
      fixtures: fixturesOverride ?? store.fixtures ?? '',
      propertyType: store.propertyType ?? '',
    });
    router.push(`/results?${params.toString()}`);
  }

  function handleDigSafeSelect(v: DigSafeStatus) {
    store.setDigSafeStatus(v);
    setTimeout(() => advanceTo(11), 400);
  }

  function handleIndoorPlumbingSelect(v: IndoorPlumbing) {
    store.setIndoorPlumbing(v);
    const nextFlow = getStepFlow(store.utilityType, store.workLocation, store.requiresExcavation, v, store.repairMethod);
    const idx = nextFlow.indexOf(11);
    const next = idx !== -1 && idx < nextFlow.length - 1 ? nextFlow[idx + 1] : null;
    if (next) setTimeout(() => advanceTo(next), 400);
    else setTimeout(goToResults, 400);
  }

  function handlePipeMaterialSelect(v: PipeMaterial) {
    store.setPipeMaterial(v);
    const f = getStepFlow(store.utilityType, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
    const idx = f.indexOf(13);
    if (idx !== -1 && idx < f.length - 1) advanceTo(f[idx + 1]);
  }

  function handleAsphaltRepairSelect(v: AsphaltRepair) {
    store.setAsphaltRepair(v);
    setTimeout(goToResults, 400);
  }

  function handleAsphaltCutSelect(v: AsphaltCut) {
    store.setAsphaltCut(v);
    const f = getStepFlow(store.utilityType, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
    const idx = f.indexOf(12);
    const next = idx !== -1 && idx < f.length - 1 ? f[idx + 1] : null;
    if (next) setTimeout(() => advanceTo(next), 400);
    else setTimeout(goToResults, 400);
  }

  const step = store.currentStep;

  return (
    <div className="min-h-screen flex flex-col bg-[#080f1e]">
      {/* Top bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <a href="/">
            <img src="/logo.png" alt="GraniteSpecs" className="h-12 w-auto bg-white rounded-lg px-2 py-1" />
          </a>
        </div>
        <button
          onClick={store.reset}
          className="text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
        >
          Start Over
        </button>
      </header>

      {/* Progress */}
      <div className="bg-slate-900/60 border-b border-slate-800 px-4 py-4 shrink-0">
        <ProgressBar
          current={displayStep}
          total={total}
          stepLabel={STEP_LABELS[step] ?? ''}
        />
      </div>

      {/* Step content */}
      <main className="flex-1 px-4 py-8 max-w-2xl mx-auto w-full">

        {step === 0 && (
          <StepCounty selected={store.county} onSelect={(county) => store.setCounty(county)} />
        )}

        {step === 1 && store.county && (
          <StepTown
            county={store.county}
            selected={store.town}
            onSelect={(town, id) => store.setTown(town, id)}
          />
        )}

        {step === 17 && (
          <StepPropertyType
            selected={store.propertyType}
            onSelect={(v: PropertyType) => {
              store.setPropertyType(v);
              setTimeout(() => advanceTo(2), 300);
            }}
          />
        )}

        {step === 2 && (
          <StepUtilityType
            selected={store.utilityType}
            onSelect={(v: UtilityType) => {
              store.setUtilityType(v);
              const nextFlow = getStepFlow(v, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
              const idx = nextFlow.indexOf(2);
              advanceTo(nextFlow[idx + 1]);
            }}
          />
        )}

        {step === 3 && (
          <StepRepairMethod
            selected={store.repairMethod}
            onSelect={(v: RepairMethod) => {
              store.setRepairMethod(v);
              advanceTo(4);
            }}
          />
        )}

        {step === 4 && (
          <StepWorkLocation
            selected={store.workLocation}
            onSelect={(v: WorkLocation) => {
              store.setWorkLocation(v);
              const nextFlow = getStepFlow(store.utilityType, v, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
              const idx = nextFlow.indexOf(4);
              advanceTo(nextFlow[idx + 1]);
            }}
          />
        )}

        {step === 5 && (
          <StepRoadType
            selected={store.roadType}
            onSelect={(v: RoadType) => {
              store.setRoadType(v);
              advanceTo(6);
            }}
          />
        )}

        {step === 6 && (
          <StepNeighborProperty
            selected={store.neighborProperty}
            onSelect={(v: NeighborProperty) => {
              store.setNeighborProperty(v);
              advanceTo(7);
            }}
          />
        )}

        {step === 7 && (
          <StepWorkType
            selected={store.workType}
            onSelect={(v: WorkType) => {
              store.setWorkType(v);
              advanceTo(8);
            }}
          />
        )}

        {step === 8 && (
          <StepPipeSize
            selected={store.pipeSize}
            utilityType={store.utilityType}
            onSelect={(v: PipeSize) => {
              store.setPipeSize(v);
              const idx = flow.indexOf(8);
              if (idx !== -1 && idx < flow.length - 1) advanceTo(flow[idx + 1]);
            }}
          />
        )}

        {step === 15 && (
          <StepExcavationRequired
            selected={store.requiresExcavation}
            onSelect={handleExcavationSelect}
          />
        )}

        {step === 9 && (
          <StepDepth
            selected={store.depth}
            onSelect={(v: ExcavationDepth) => {
              store.setDepth(v);
              advanceTo(10);
            }}
          />
        )}

        {step === 10 && (
          <StepDigSafe
            selected={store.digSafeStatus}
            onSelect={handleDigSafeSelect}
          />
        )}

        {step === 11 && (
          <StepIndoorPlumbing
            selected={store.indoorPlumbing}
            town={store.town}
            onSelect={handleIndoorPlumbingSelect}
          />
        )}

        {step === 16 && (
          <StepFixtures
            selected={store.fixtures}
            onSelect={(v) => {
              store.setFixtures(v);
              const nextFlow = getStepFlow(store.utilityType, store.workLocation, store.requiresExcavation, store.indoorPlumbing, store.repairMethod);
              const idx = nextFlow.indexOf(16);
              const next = idx !== -1 && idx < nextFlow.length - 1 ? nextFlow[idx + 1] : null;
              if (next) advanceTo(next);
              else goToResults(v);
            }}
          />
        )}

        {step === 12 && (
          <StepAsphaltCut
            selected={store.asphaltCut}
            onSelect={handleAsphaltCutSelect}
          />
        )}

        {step === 13 && (
          <StepPipeMaterial
            selected={store.pipeMaterial}
            utilityType={store.utilityType}
            onSelect={handlePipeMaterialSelect}
          />
        )}

        {step === 14 && (
          <StepAsphaltRepair
            selected={store.asphaltRepair}
            onSelect={handleAsphaltRepairSelect}
          />
        )}
      </main>

      {/* Bottom nav */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-4 shrink-0">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={goBack}
            disabled={displayStep <= 1}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 font-semibold transition-colors min-h-[52px]"
          >
            ← Back
          </button>
          <div className="text-slate-600 text-sm">{displayStep} / {total}</div>
          <div className="text-slate-500 text-sm text-right">
            Tap a button<br />to continue
          </div>
        </div>
      </div>
    </div>
  );
}
