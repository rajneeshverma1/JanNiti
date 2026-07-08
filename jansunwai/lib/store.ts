import { Complaint, WARDS } from "./types";
import { scoreComplaint } from "./scoring";

const STORAGE_KEY = "jansunwai:complaints:v1";

function seedComplaints(): Complaint[] {
  const raw: any[] = [
    {
      id: "c1",
      trackingId: "JS-2601",
      title: "Roof leaking in primary school, monsoon damage",
      description:
        "Classroom roof of the government primary school has been leaking for two months. Children are being moved to a single dry room.",
      category: "Education",
      ward: "Ward 7 — Barabanki Town",
      lat: 26.9299,
      lng: 81.1897,
      language: "Hindi",
      status: "under_review",
      isSilentZone: false,
      createdAt: "2026-06-02T09:12:00Z",
    },
    {
      id: "c2",
      trackingId: "JS-2602",
      title: "Hand pump broken for 3 weeks",
      description: "Only functioning hand pump in the cluster has been broken since mid-June. Women walking 1.5km for water.",
      category: "Water Supply",
      ward: "Bansa Cluster",
      lat: 26.9451,
      lng: 81.2103,
      language: "Awadhi",
      status: "submitted",
      isSilentZone: true,
      createdAt: "2026-06-18T14:40:00Z",
      voiceTextHindi: "हमरे गाँव मा हैण्डपम्प बिगड़ा पडा है, पानी पिऐ क बहुत आफत है।",
      voiceAudioUrl: "demo_audio.mp3",
      citizenName: "Ram Dulari",
      citizenPhone: "9876543210"
    },
    {
      id: "c3",
      trackingId: "JS-2603",
      title: "Approach road washed out after rain",
      description: "The main approach road connecting Rampur to the highway has large potholes and is impassable for two-wheelers.",
      category: "Roads",
      ward: "Rampur Approach",
      lat: 26.9105,
      lng: 81.1705,
      language: "Hindi",
      status: "submitted",
      isSilentZone: false,
      createdAt: "2026-06-20T08:05:00Z",
      detectedLabels: ["Pothole", "Waterlogged Road", "Erosion"],
      photoName: "road_washout.jpg"
    },
    {
      id: "c4",
      trackingId: "JS-2604",
      title: "Streetlights not working, safety concern",
      description: "Six consecutive streetlights out along the New Colony main road. Residents report safety concerns after dark.",
      category: "Electricity",
      ward: "New Colony",
      lat: 26.9587,
      lng: 81.1502,
      language: "English",
      status: "submitted",
      isSilentZone: false,
      createdAt: "2026-06-21T19:22:00Z",
    },
    {
      id: "c5",
      trackingId: "JS-2605",
      title: "No ANM visit in 2 months, pregnant women affected",
      description: "The auxiliary nurse midwife has not visited Deoria Ghat in two months. Several pregnant women have missed checkups.",
      category: "Health",
      ward: "Deoria Ghat",
      lat: 26.922,
      lng: 81.228,
      language: "Awadhi",
      status: "submitted",
      isSilentZone: true,
      createdAt: "2026-06-22T11:00:00Z",
      voiceTextHindi: "द्वि महीना से कउनो एएनएम दीदी नाहीं आई हैं, जच्चा-बच्चा परेशान हैं।",
      voiceAudioUrl: "demo_audio_anm.mp3",
    },
    {
      id: "c6",
      trackingId: "JS-2606",
      title: "Open drain near school, mosquito breeding",
      description: "Uncovered drain next to the school has become a mosquito breeding site. Two dengue cases reported nearby last month.",
      category: "Sanitation",
      ward: "Fatehpur Block",
      lat: 26.9012,
      lng: 81.2451,
      language: "Hindi",
      status: "submitted",
      isSilentZone: true,
      createdAt: "2026-06-25T07:30:00Z",
      detectedLabels: ["Stagnant Water", "Open Gutter", "Garbage Pile"],
      photoName: "drain_school.jpg"
    },
    {
      id: "c7",
      trackingId: "JS-2607",
      title: "Similar water complaint, adjoining hamlet",
      description: "Same hand pump issue affecting the adjoining hamlet in Bansa Cluster — second report this month.",
      category: "Water Supply",
      ward: "Bansa Cluster",
      lat: 26.944,
      lng: 81.2095,
      language: "Hindi",
      status: "submitted",
      isSilentZone: true,
      createdAt: "2026-06-27T10:15:00Z",
    },
  ];

  const withDefaults = raw.map((r) => ({
    ...r,
    priorityScore: 0,
    spamScore: 5,
    isMpladsFit: true,
  })) as Complaint[];

  return withScores(withDefaults);
}

function withScores(complaints: Complaint[]): Complaint[] {
  return complaints.map((c) => {
    const { score, spamScore, spamReason, isMpladsFit, mpladsReason, duplicateClusterId } = scoreComplaint(c, complaints);
    return {
      ...c,
      priorityScore: score,
      spamScore,
      spamReason,
      isMpladsFit,
      mpladsReason,
      duplicateClusterId,
    };
  });
}

export function loadComplaints(): Complaint[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedComplaints();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as Complaint[];
  } catch {
    return seedComplaints();
  }
}

function persist(complaints: Complaint[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
}

export function addComplaint(
  input: Pick<
    Complaint,
    | "title"
    | "description"
    | "category"
    | "ward"
    | "language"
    | "citizenName"
    | "citizenPhone"
    | "photoName"
    | "photoUrl"
    | "voiceTextHindi"
    | "voiceAudioUrl"
    | "detectedLabels"
  >
): Complaint {
  const existing = loadComplaints();
  const wardMeta = WARDS.find((w) => w.name === input.ward);

  const draft: Complaint = {
    id: `c${Date.now()}`,
    trackingId: `JS-${Math.floor(1000 + Math.random() * 9000)}`,
    status: "submitted",
    isSilentZone: wardMeta?.deprived ?? false,
    lat: wardMeta?.lat ?? 26.93,
    lng: wardMeta?.lng ?? 81.19,
    createdAt: new Date().toISOString(),
    priorityScore: 0,
    spamScore: 5,
    isMpladsFit: true,
    ...input,
  };

  const { score, spamScore, spamReason, isMpladsFit, mpladsReason, duplicateClusterId } = scoreComplaint(
    draft,
    existing
  );
  
  draft.priorityScore = score;
  draft.spamScore = spamScore;
  draft.spamReason = spamReason;
  draft.isMpladsFit = isMpladsFit;
  draft.mpladsReason = mpladsReason;
  draft.duplicateClusterId = duplicateClusterId;

  const updated = [draft, ...existing];
  persist(updated);
  return draft;
}

export function updateStatus(id: string, status: Complaint["status"]): Complaint[] {
  const existing = loadComplaints();
  const updated = existing.map((c) => (c.id === id ? { ...c, status } : c));
  persist(updated);
  return updated;
}

export function resetToSeed(): Complaint[] {
  const seeded = seedComplaints();
  persist(seeded);
  return seeded;
}
