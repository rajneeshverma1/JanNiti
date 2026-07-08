export interface Submission {
  id: string;
  text: string;
  language: string;
  category: string;
  severity: string;
  isSpam: boolean;
  trustScore: number;
  lat: number | null;
  lng: number | null;
  createdAt: Date;
  clusterId: string | null;
}

export interface Cluster {
  id: string;
  title: string;
  category: string;
  urgencyScore: number;
  affectedLocality: string;
  createdAt: Date;
  submissions?: Submission[];
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  category: string;
  targetLocality: string;
  sroiScore: number;
  estimatedBeneficiaries: number;
  rationale: string;
  matchedScheme: string | null;
  estimatedCost: string;
  createdAt: Date;
}

// MUTABLE IN-MEMORY STATE FOR DEMO PURPOSES
// We use the global object to prevent Next.js from creating separate module instances 
// for the API route and the Dashboard Server Component during development.

const globalAny: any = global;

if (!globalAny.dummyStats) {
  globalAny.dummyStats = {
    totalSubmissions: 0,
    spamCount: 0,
    activeClusters: 0,
    silentZones: 0
  };
  globalAny.dummyClusters = [];
  globalAny.dummyRecommendations = [];
}

export const dummyClusters: (Cluster & { submissions: Submission[] })[] = globalAny.dummyClusters;
export const dummyRecommendations: ProjectRecommendation[] = globalAny.dummyRecommendations;
export const dummyStats = globalAny.dummyStats;
