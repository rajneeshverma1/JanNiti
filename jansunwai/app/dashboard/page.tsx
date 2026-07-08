"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Complaint, ComplaintStatus, CATEGORIES, WARDS, STATUS_LABEL } from "@/lib/types";
import { loadComplaints, updateStatus, resetToSeed } from "@/lib/store";
import { scoreComplaint } from "@/lib/scoring";
import { getSession, logout, Session } from "@/lib/auth";
import Badge from "@/components/ui/Badge";

const HotspotMap = dynamic(() => import("@/components/HotspotMap"), {
  ssr: false,
  loading: () => (
    <div className="border-[1.5px] border-smoky-black rounded-sm h-[420px] flex items-center justify-center font-mono text-sm text-olive-drab">
      Loading map…
    </div>
  ),
});

const NEXT_STATUS: Record<ComplaintStatus, ComplaintStatus | null> = {
  submitted: "under_review",
  under_review: "prioritized",
  prioritized: "in_progress",
  in_progress: "resolved",
  resolved: null,
};

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [wardFilter, setWardFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    setSession(s);
    setComplaints(loadComplaints());
    setMounted(true);
  }, [router]);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const filtered = useMemo(() => {
    return complaints
      .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
      .filter((c) => wardFilter === "all" || c.ward === wardFilter)
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [complaints, categoryFilter, wardFilter]);

  const selected = complaints.find((c) => c.id === selectedId) ?? null;
  const selectedBreakdown = selected
    ? scoreComplaint(selected, complaints).reasons
    : [];

  const clusterComplaints = useMemo(() => {
    if (!selected) return [];
    const clusterId = selected.duplicateClusterId || selected.id;
    return complaints.filter(
      (c) => c.id !== selected.id && (c.duplicateClusterId === clusterId || c.id === clusterId)
    );
  }, [selected, complaints]);

  const stats = useMemo(() => {
    const open = complaints.filter((c) => c.status !== "resolved").length;
    const silent = complaints.filter((c) => c.isSilentZone).length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;
    return { total: complaints.length, open, silent, resolved };
  }, [complaints]);

  function advanceStatus(c: Complaint) {
    const next = NEXT_STATUS[c.status];
    if (!next) return;
    const updated = updateStatus(c.id, next);
    setComplaints(updated);
  }

  function handleReset() {
    setComplaints(resetToSeed());
    setSelectedId(null);
  }

  if (!mounted) {
    return (
      <main className="max-w-[1180px] mx-auto px-8 py-14 font-mono text-sm text-olive-drab">
        Loading dashboard…
      </main>
    );
  }

  return (
    <main className="max-w-[1180px] mx-auto px-8 py-10">
      <div className="flex justify-between items-end flex-wrap gap-4 mb-8">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.15em] text-stamp-red mb-2">
            MP office{session && <span className="text-olive-drab"> · signed in as {session.username}</span>}
          </div>
          <h1 className="font-serif font-semibold text-[30px] sm:text-[36px]">
            Ranked worklist
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="btn btn-ghost text-[11px]">
            Reset demo data
          </button>
          <button onClick={handleLogout} className="btn btn-ghost text-[11px]">
            Log out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-9">
        {[
          ["Total complaints", stats.total],
          ["Open", stats.open],
          ["Silent-zone flagged", stats.silent],
          ["Resolved", stats.resolved],
        ].map(([label, value]) => (
          <div key={label as string} className="border-[1.5px] border-smoky-black rounded-sm p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-olive-drab mb-1">
              {label}
            </div>
            <div className="font-serif font-semibold text-2xl">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <select
          className="input w-auto"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select className="input w-auto" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
          <option value="all">All wards</option>
          {WARDS.map((w) => (
            <option key={w.name} value={w.name}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="border-[1.5px] border-smoky-black rounded-sm">
          <div className="hidden md:grid grid-cols-[50px_1fr_100px_130px] gap-3 px-5 py-3 bg-smoky-black text-bone font-mono text-[10px] uppercase tracking-wider">
            <div>Rank</div>
            <div>Complaint</div>
            <div>Score</div>
            <div>Status</div>
          </div>
          {filtered.length === 0 && (
            <div className="p-6 text-sm text-[#3a3a33] font-mono">No complaints match these filters.</div>
          )}
          {filtered.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left grid md:grid-cols-[50px_1fr_100px_130px] gap-3 px-5 py-4 items-center border-b border-smoky-black/15 last:border-none hover:bg-bone/60 transition-colors ${
                selectedId === c.id ? "bg-bone" : ""
              }`}
            >
              <div className="font-serif font-bold text-xl text-olive-drab">{i + 1}</div>
              <div>
                <div className="font-serif font-semibold text-[15px]">{c.title}</div>
                <div className="text-xs text-[#3a3a33]">
                  {c.ward} · {c.category} · {c.trackingId}
                </div>
              </div>
              <div className="font-mono text-lg font-bold text-stamp-red">{c.priorityScore}</div>
              <div>
                <Badge tone={c.status === "resolved" ? "success" : c.isSilentZone ? "urgent" : "default"}>
                  {STATUS_LABEL[c.status]}
                </Badge>
              </div>
            </button>
          ))}
        </div>

        <div>
          {selected ? (
            <div className="border-[1.5px] border-smoky-black rounded-sm p-5 sticky top-24 space-y-5 max-h-[85vh] overflow-y-auto">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-olive-drab mb-1">
                  {selected.trackingId}
                </div>
                <h3 className="font-serif font-semibold text-lg leading-tight mb-2">{selected.title}</h3>
                <p className="text-xs text-[#3a3a33] leading-relaxed">{selected.description}</p>
              </div>

              {/* Badges row */}
              <div className="flex gap-2 flex-wrap pb-2 border-b border-smoky-black/10">
                <Badge>{selected.category}</Badge>
                <Badge tone="muted">{selected.language}</Badge>
                {selected.isSilentZone && <Badge tone="urgent">Silent zone</Badge>}
              </div>

              {/* MPLADS Guidelines Fit Stamped Status */}
              <div className={`border p-3.5 rounded-sm ${selected.isMpladsFit ? 'border-olive-drab/40 bg-olive-drab/5 text-olive-drab' : 'border-stamp-red/40 bg-stamp-red/5 text-stamp-red'}`}>
                <div className="font-serif font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span>{selected.isMpladsFit ? '🛡️ MPLADS Asset: Eligible' : '⚠️ MPLADS Asset: Ineligible'}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#3a3a33] font-mono">
                  {selected.mpladsReason || (selected.isMpladsFit ? 'Eligible for physical infrastructure development.' : 'Ineligible for public fund allocation.')}
                </p>
              </div>

              {/* Voice Intake Box */}
              {selected.voiceTextHindi && (
                <div className="border border-smoky-black/15 bg-bone/30 p-3.5 rounded-sm space-y-2">
                  <div className="font-serif font-bold text-xs text-olive-drab flex items-center gap-1.5">
                    <span>🎤 Intake Source: Voice Call</span>
                  </div>
                  
                  {/* Styled player */}
                  <div className="bg-smoky-black/5 p-2 rounded-sm flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[#3a3a33]">Recorded call audio</span>
                    <audio controls className="h-6 max-w-[180px] text-xs" src={selected.voiceAudioUrl || '#'} />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[9px] font-mono uppercase text-[#6a6a5f]">Bhashini Speech-to-Text:</div>
                    <p className="text-xs italic text-[#3a3a33] bg-floral-white p-2 border border-smoky-black/10 rounded-sm">
                      &ldquo;{selected.voiceTextHindi}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {/* Vision verified image */}
              {selected.photoUrl && (
                <div className="border border-smoky-black/15 bg-bone/30 p-3 rounded-sm space-y-2">
                  <div className="font-serif font-bold text-xs text-olive-drab">🖼️ AI Vision Verification</div>
                  <div className="relative border border-smoky-black rounded-sm overflow-hidden bg-black flex justify-center items-center h-[180px]">
                    <img src={selected.photoUrl} alt="Vision upload preview" className="max-h-[180px] object-contain opacity-90" />
                    
                    {/* Visual bounding boxes overlay */}
                    <div 
                      className="absolute border-2 border-stamp-red border-dashed rounded-sm"
                      style={{ top: "30%", left: "20%", width: "45%", height: "40%" }}
                    >
                      <span className="bg-stamp-red text-bone text-[7px] px-1 font-mono uppercase absolute top-0 left-0 transform -translate-y-full">
                        Defect Detected
                      </span>
                    </div>
                  </div>
                  {selected.detectedLabels && (
                    <div className="flex gap-1 py-1 flex-wrap">
                      {selected.detectedLabels.map((l) => (
                        <span key={l} className="px-2 py-0.5 bg-smoky-black/5 text-[#3a3a33] border border-smoky-black/10 rounded-sm font-mono text-[9px]">
                          {l}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Spam/Campaign Meter */}
              <div className="border border-smoky-black/15 bg-bone/30 p-3.5 rounded-sm space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-serif font-bold text-xs">Spam &amp; Campaign Audit</span>
                  <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-sm font-bold ${
                    selected.spamScore >= 60 
                      ? 'bg-stamp-red/10 text-stamp-red' 
                      : selected.spamScore >= 20 
                      ? 'bg-amber-600/10 text-amber-700' 
                      : 'bg-emerald-600/10 text-emerald-700'
                  }`}>
                    {selected.spamScore >= 60 ? 'HIGH RISK' : selected.spamScore >= 20 ? 'MEDIUM RISK' : 'LOW RISK'}
                  </span>
                </div>
                <div className="w-full bg-smoky-black/10 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${selected.spamScore >= 60 ? 'bg-stamp-red' : selected.spamScore >= 20 ? 'bg-amber-600' : 'bg-emerald-600'}`} 
                    style={{ width: `${selected.spamScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#3a3a33] leading-normal font-mono">
                  {selected.spamReason || 'Spam Risk: Low (Unique complaint profile)'}
                </p>
              </div>

              {/* Similarity Deduplication Clusters */}
              <div className="border border-smoky-black/15 bg-bone/30 p-3.5 rounded-sm space-y-2">
                <div className="font-serif font-bold text-xs flex justify-between items-center">
                  <span>🔗 Duplicate Case Clustering</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-smoky-black text-bone rounded-sm">
                    Size: {clusterComplaints.length + 1}
                  </span>
                </div>
                
                {clusterComplaints.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-[#3a3a33] leading-normal font-mono">
                      Semantic engine grouped these duplicates from the same area:
                    </p>
                    <div className="space-y-1 max-h-[120px] overflow-y-auto pr-1">
                      {clusterComplaints.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setSelectedId(c.id)}
                          className="w-full text-left p-1.5 hover:bg-smoky-black/5 rounded-sm border border-transparent hover:border-smoky-black/10 transition-all flex justify-between items-center text-xs"
                        >
                          <span className="truncate font-semibold max-w-[185px] text-[#3a3a33]">{c.title}</span>
                          <span className="font-mono text-[9px] text-stamp-red">{c.priorityScore} pts</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-[#6a6a5f] italic leading-normal">
                    No other duplicates currently detected in this constituency sector.
                  </p>
                )}
              </div>

              {/* Scoring breakdown details */}
              <div className="border border-smoky-black/15 bg-bone/30 p-3.5 rounded-sm space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-olive-drab">
                  Scoring Formula Breakdown
                </div>
                <ul className="text-[12px] text-[#3a3a33] list-disc list-inside space-y-1 leading-snug">
                  {selectedBreakdown.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              {/* Status Action Buttons */}
              <div className="pt-2 border-t border-smoky-black/10">
                <div className="text-xs text-[#3a3a33] mb-3">
                  Current Status: <b>{STATUS_LABEL[selected.status]}</b>
                </div>

                {NEXT_STATUS[selected.status] ? (
                  <button className="btn btn-primary w-full py-2.5 text-xs font-mono uppercase tracking-wider" onClick={() => advanceStatus(selected)}>
                    Move to &ldquo;{STATUS_LABEL[NEXT_STATUS[selected.status]!]}&rdquo;
                  </button>
                ) : (
                  <div className="text-xs text-[#3a3a33] font-mono bg-emerald-600/10 border border-emerald-600/20 p-2 text-center rounded-sm">
                    Status: Case Resolved.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="border-[1.5px] border-dashed border-smoky-black/40 rounded-sm p-6 text-sm text-[#3a3a33] font-mono">
              Select a complaint to see its full score breakdown and update status.
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="font-serif font-semibold text-xl mb-4">Demand hotspot map</h2>
        <HotspotMap complaints={filtered} />
      </div>
    </main>
  );
}
