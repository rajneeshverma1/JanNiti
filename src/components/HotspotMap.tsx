"use client";

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet's default icon path issues in Next.js
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function HotspotMap() {
  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border shadow-sm">
      <MapContainer 
        center={[26.8467, 80.9462]} 
        zoom={12} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* Heat Zones / Clusters */}
        <Circle center={[26.8467, 80.9462]} radius={800} pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.2 }}>
          <Popup>
            <div className="font-semibold">Drinking Water Shortage</div>
            <div className="text-sm text-zinc-500">85+ submissions</div>
          </Popup>
        </Circle>

        <Circle center={[26.8500, 80.9500]} radius={500} pathOptions={{ color: 'orange', fillColor: 'orange', fillOpacity: 0.2 }}>
          <Popup>
            <div className="font-semibold">School Roof Damage</div>
            <div className="text-sm text-zinc-500">Ward 4</div>
          </Popup>
        </Circle>

        {/* Silent Zone (Underserved) */}
        <Circle center={[26.8300, 80.9200]} radius={1000} pathOptions={{ color: 'gray', fillColor: 'gray', fillOpacity: 0.1, dashArray: '4' }}>
          <Popup>
            <div className="font-semibold">Silent Zone (Low Digital Activity)</div>
            <div className="text-sm text-zinc-500">High deprivation index, low submissions. Needs proactive outreach.</div>
          </Popup>
        </Circle>

        {/* Individual Submission Pins */}
        <Marker position={[26.8470, 80.9470]} icon={icon}>
          <Popup>Submission: "No drinking water for 3 days"</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
