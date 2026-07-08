"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { Complaint } from "@/lib/types";

function colorFor(c: Complaint) {
  if (c.isSilentZone) return "#565449";
  if (c.priorityScore >= 80) return "#8A2E2E";
  if (c.priorityScore >= 60) return "#8A2E2E";
  return "#B7AE94";
}

export default function HotspotMap({ complaints }: { complaints: Complaint[] }) {
  const center: [number, number] = [26.93, 81.19]; // constituency center, demo

  return (
    <div className="border-[1.5px] border-smoky-black rounded-sm overflow-hidden h-[420px] relative">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {complaints.map((c) => (
          <CircleMarker
            key={c.id}
            center={[c.lat, c.lng]}
            radius={8 + c.priorityScore / 12}
            pathOptions={{
              color: colorFor(c),
              fillColor: colorFor(c),
              fillOpacity: 0.5,
              weight: 1.5,
            }}
          >
            <Popup>
              <div style={{ fontFamily: "monospace", fontSize: 12 }}>
                <strong>{c.title}</strong>
                <br />
                {c.ward}
                <br />
                Priority index: {c.priorityScore}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <div className="absolute bottom-3 left-3 z-[1000] bg-floral-white/95 border border-smoky-black rounded-sm px-3 py-2 font-mono text-[10.5px] flex gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#8A2E2E" }} /> High priority
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#565449" }} /> Silent zone
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#B7AE94" }} /> Lower priority
        </span>
      </div>
    </div>
  );
}
