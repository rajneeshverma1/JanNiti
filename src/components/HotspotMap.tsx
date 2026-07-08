"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Submission, Cluster, InfrastructureAsset } from '@prisma/client';

interface HotspotMapProps {
  submissions: Submission[];
  clusters: (Cluster & { submissions: Submission[] })[];
  infrastructureAssets: InfrastructureAsset[];
}

export default function HotspotMap({ submissions, clusters, infrastructureAssets }: HotspotMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Custom HTML-based Leaflet markers using Tailwind CSS for premium look
  const submissionIcon = L.divIcon({
    html: `
      <div class="relative flex h-6 w-6">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-6 w-6 bg-indigo-600 border-2 border-white items-center justify-center shadow-md">
          <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
        </span>
      </div>
    `,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });

  const warningAssetIcon = L.divIcon({
    html: `
      <div class="relative flex h-7 w-7">
        <span class="animate-pulse absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-7 w-7 bg-red-600 border-2 border-white items-center justify-center shadow-lg">
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </span>
      </div>
    `,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });

  const functionalAssetIcon = L.divIcon({
    html: `
      <div class="relative flex h-6 w-6">
        <span class="relative inline-flex rounded-full h-6 w-6 bg-emerald-600 border-2 border-white items-center justify-center shadow-md">
          <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path>
          </svg>
        </span>
      </div>
    `,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });

  // Calculate coordinates for a cluster based on the average of its submissions
  const getClusterCenter = (cluster: Cluster & { submissions: Submission[] }): [number, number] | null => {
    const coords = cluster.submissions.filter(s => s.lat && s.lng);
    if (coords.length === 0) {
      if (cluster.affectedLocality.includes("Rampur")) return [26.8467, 80.9462];
      if (cluster.affectedLocality.includes("Ward 4")) return [26.8500, 80.9500];
      if (cluster.affectedLocality.includes("Shastri")) return [26.8300, 80.9300];
      return null;
    }
    const sumLat = coords.reduce((sum, s) => sum + (s.lat || 0), 0);
    const sumLng = coords.reduce((sum, s) => sum + (s.lng || 0), 0);
    return [sumLat / coords.length, sumLng / coords.length];
  };

  return (
    <div className="h-[450px] w-full rounded-xl overflow-hidden border border-zinc-200">
      <MapContainer 
        center={[26.843, 80.944]} 
        zoom={13} 
        style={{ height: '100%', width: '100%', background: '#f4f4f5' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* Render Circles for Clusters */}
        {clusters.map((cluster) => {
          const center = getClusterCenter(cluster);
          if (!center) return null;
          
          const isCritical = cluster.urgencyScore >= 80;
          const radius = Math.min(300 + (cluster.submissions.length * 120), 1000);
          
          return (
            <Circle 
              key={cluster.id} 
              center={center} 
              radius={radius} 
              pathOptions={{ 
                color: isCritical ? '#dc2626' : '#ea580c', 
                fillColor: isCritical ? '#ef4444' : '#f97316', 
                fillOpacity: 0.15,
                weight: 1.5
              }}
            >
              <Popup>
                <div className="p-1 space-y-1 font-sans">
                  <div className="flex justify-between items-center gap-4">
                    <span className="font-extrabold text-sm text-zinc-900">{cluster.title}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isCritical ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                    }`}>
                      Score: {cluster.urgencyScore}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500 font-semibold">Locality: {cluster.affectedLocality}</div>
                  <div className="text-xs font-medium text-zinc-600 pt-1 border-t mt-1">
                    {cluster.submissions.length} citizen representations grouped.
                  </div>
                </div>
              </Popup>
            </Circle>
          );
        })}

        {/* Render Individual Submission Markers */}
        {submissions.map((sub) => {
          if (!sub.lat || !sub.lng) return null;
          return (
            <Marker 
              key={sub.id} 
              position={[sub.lat, sub.lng]} 
              icon={submissionIcon}
            >
              <Popup>
                <div className="p-1.5 space-y-2 max-w-[200px] font-sans">
                  <div className="flex justify-between items-center gap-2 border-b pb-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-400">{sub.category}</span>
                    <span className="text-[9px] font-black text-red-600 uppercase">{sub.severity}</span>
                  </div>
                  <p className="text-xs italic text-zinc-700 font-medium leading-relaxed">
                    "{sub.text}"
                  </p>
                  <div className="text-[9px] text-zinc-400 font-semibold text-right">
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Render Infrastructure Assets Gaps */}
        {infrastructureAssets.map((asset) => (
          <Marker
            key={asset.id}
            position={[asset.lat, asset.lng]}
            icon={asset.status === 'Needs Repair' ? warningAssetIcon : functionalAssetIcon}
          >
            <Popup>
              <div className="p-1.5 space-y-1 font-sans">
                <div className="flex justify-between items-start gap-3">
                  <span className="font-extrabold text-sm text-zinc-900 leading-tight">{asset.name}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    asset.status === 'Needs Repair' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {asset.status}
                  </span>
                </div>
                <div className="text-xs text-zinc-500 font-medium">Type: {asset.type}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Silent Zone Indicator (Underserved Area) */}
        <Circle 
          center={[26.8300, 80.9200]} 
          radius={800} 
          pathOptions={{ 
            color: '#71717a', 
            fillColor: '#94a3b8', 
            fillOpacity: 0.05, 
            dashArray: '5, 5',
            weight: 1.5
          }}
        >
          <Popup>
            <div className="p-1 space-y-1 font-sans">
              <span className="font-extrabold text-sm text-zinc-900">Silent Zone: Shastri Nagar</span>
              <div className="text-xs text-zinc-500 font-medium">Digital Grievance Index: Extremely Low</div>
              <p className="text-xs text-zinc-600 leading-relaxed pt-1 border-t mt-1">
                This zone has high population density and material deprivation, but lacks digital representation. Requires a manual grievance camp.
              </p>
            </div>
          </Popup>
        </Circle>

      </MapContainer>
    </div>
  );
}
