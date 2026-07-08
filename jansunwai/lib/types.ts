export type ComplaintCategory =
  | "Roads"
  | "Water Supply"
  | "Electricity"
  | "Education"
  | "Health"
  | "Sanitation"
  | "Other";

export type ComplaintStatus =
  | "submitted"
  | "under_review"
  | "prioritized"
  | "in_progress"
  | "resolved";

export interface Complaint {
  id: string;
  trackingId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  ward: string;
  lat: number;
  lng: number;
  language: string;
  citizenName?: string;
  citizenPhone?: string;
  photoName?: string;
  photoUrl?: string; // Base64 image contents or blob URL for UI visualization
  status: ComplaintStatus;
  priorityScore: number;
  isSilentZone: boolean;
  createdAt: string;
  // New AI & Analysis parameters from Research Paper specs
  voiceTextHindi?: string;
  voiceAudioUrl?: string;
  detectedLabels?: string[];
  spamScore: number;
  spamReason?: string;
  isMpladsFit: boolean;
  mpladsReason?: string;
  duplicateClusterId?: string;
}

export const CATEGORIES: ComplaintCategory[] = [
  "Roads",
  "Water Supply",
  "Electricity",
  "Education",
  "Health",
  "Sanitation",
  "Other",
];

export const LANGUAGES = ["Hindi", "English", "Awadhi", "Urdu"];

// Sample wards for the constituency, with rough coordinates and a
// deprivation flag used by the scoring model to detect "silent zones"
// (high need, historically low submission volume).
export const WARDS: { name: string; lat: number; lng: number; deprived: boolean }[] = [
  { name: "Ward 7 — Barabanki Town", lat: 26.9299, lng: 81.1897, deprived: false },
  { name: "Bansa Cluster", lat: 26.9451, lng: 81.2103, deprived: true },
  { name: "Rampur Approach", lat: 26.9105, lng: 81.1705, deprived: false },
  { name: "New Colony", lat: 26.9587, lng: 81.1502, deprived: false },
  { name: "Deoria Ghat", lat: 26.922, lng: 81.228, deprived: true },
  { name: "Fatehpur Block", lat: 26.9012, lng: 81.2451, deprived: true },
];

export const STATUS_LABEL: Record<ComplaintStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  prioritized: "Prioritized",
  in_progress: "In progress",
  resolved: "Resolved",
};
