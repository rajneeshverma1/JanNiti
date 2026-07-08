"use client";

import dynamic from 'next/dynamic';
import { Submission, Cluster, InfrastructureAsset } from '@prisma/client';

const HotspotMap = dynamic(() => import('./HotspotMap'), { 
  ssr: false, 
  loading: () => (
    <div className="h-[450px] w-full bg-zinc-50 animate-pulse rounded-xl border border-zinc-200 flex flex-col items-center justify-center text-zinc-400 gap-2">
      <div className="w-6 h-6 border-2 border-zinc-300 border-t-zinc-800 rounded-full animate-spin"></div>
      <span className="text-xs font-semibold tracking-wide text-zinc-500">Loading Geospatial Analysis Platform...</span>
    </div>
  )
});

interface MapWrapperProps {
  submissions: Submission[];
  clusters: (Cluster & { submissions: Submission[] })[];
  infrastructureAssets: InfrastructureAsset[];
}

export default function MapWrapper({ submissions, clusters, infrastructureAssets }: MapWrapperProps) {
  return (
    <HotspotMap 
      submissions={submissions} 
      clusters={clusters} 
      infrastructureAssets={infrastructureAssets} 
    />
  );
}
