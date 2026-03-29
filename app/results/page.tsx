import { Suspense } from 'react';
import { ResultsPage } from '@/components/results/ResultsPage';

interface Props {
  searchParams: Promise<Record<string, string>>;
}

async function fetchResults(params: Record<string, string>) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${appUrl}/api/results?${qs}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

async function ResultsLoader({ searchParams }: { searchParams: Record<string, string> }) {
  const data = await fetchResults(searchParams);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        <div className="text-center">
          <p className="text-xl font-bold mb-2">Could not load results</p>
          <a href="/wizard" className="text-amber-400 underline">Start over</a>
        </div>
      </div>
    );
  }

  const params = {
    town: searchParams.town ?? '',
    county: searchParams.county ?? '',
    utility: searchParams.utility ?? '',
    method: searchParams.method ?? '',
    location: searchParams.location ?? '',
    roadType: searchParams.roadType ?? '',
    workType: searchParams.workType ?? '',
    pipeSize: searchParams.pipeSize ?? '',
    depth: searchParams.depth ?? '',
    excavation: searchParams.excavation ?? 'true',
    neighborProperty: searchParams.neighborProperty ?? '',
    digSafe: searchParams.digSafe ?? '',
    indoorPlumbing: searchParams.indoorPlumbing ?? '',
    asphaltCut: searchParams.asphaltCut ?? '',
    pipeMaterial: searchParams.pipeMaterial ?? '',
    asphaltRepair: searchParams.asphaltRepair ?? '',
    fixtures: searchParams.fixtures ?? '',
    propertyType: searchParams.propertyType ?? '',
  };

  return <ResultsPage params={params} data={data} />;
}

export default async function ResultsPageRoute({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading specs...</p>
          </div>
        </div>
      }
    >
      <ResultsLoader searchParams={resolvedParams} />
    </Suspense>
  );
}
