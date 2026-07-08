"use client";

import dynamic from 'next/dynamic';

const HotspotMap = dynamic(() => import('./HotspotMap'), { 
  ssr: false, 
  loading: () => <div className="h-[400px] w-full bg-zinc-100 animate-pulse rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-400">Loading Map Data...</div> 
});

export default function MapWrapper() {
  return <HotspotMap />;
}
