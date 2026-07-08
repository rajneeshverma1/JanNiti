import { Complaint, ComplaintCategory } from "./types";

const CATEGORY_WEIGHT: Record<ComplaintCategory, number> = {
  Health: 10,
  "Water Supply": 9,
  Sanitation: 7,
  Roads: 6,
  Electricity: 6,
  Education: 5,
  Other: 3,
};

export interface ScoreBreakdown {
  score: number;
  reasons: string[];
  spamScore: number;
  spamReason?: string;
  isMpladsFit: boolean;
  mpladsReason?: string;
  duplicateClusterId?: string;
}

/**
 * Computes Jaccard Similarity between two text strings
 */
export function calculateJaccardSimilarity(text1: string, text2: string): number {
  const getTokens = (str: string) => {
    return new Set(
      str
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );
  };

  const set1 = getTokens(text1);
  const set2 = getTokens(text2);

  if (set1.size === 0 || set2.size === 0) return 0;

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return intersection.size / union.size;
}

/**
 * Checks if a complaint is eligible for MPLADS (Member of Parliament Local Area Development Scheme) funding
 */
export function checkMpladsEligibility(
  title: string,
  description: string,
  category: ComplaintCategory
): { fit: boolean; reason: string } {
  const text = `${title} ${description}`.toLowerCase();

  // Ineligible terms based on MPLADS guidelines (maintenance, private benefits, consumables, etc.)
  const privateKeywords = [
    "my house", "my roof", "my toilet", "personal", "private land", "private compound", 
    "sewing machine", "laptop for me", "individual assistance", "my shop"
  ];
  const maintenanceKeywords = [
    "repairing fan", "cleaning school", "sweeping", "operational expense", 
    "salary", "pay wages", "buy medicines", "consumables", "maintenance of"
  ];

  for (const kw of privateKeywords) {
    if (text.includes(kw)) {
      return {
        fit: false,
        reason: `UNFIT: MPLADS guidelines strictly prohibit funds for individual/private benefits or private land structures (${kw}).`,
      };
    }
  }

  for (const kw of maintenanceKeywords) {
    if (text.includes(kw)) {
      return {
        fit: false,
        reason: `UNFIT: Maintenance, operational expenses, or consumables (${kw}) are ineligible. Funds must build durable public infrastructure.`,
      };
    }
  }

  // Eligible infrastructure categories
  if (category === "Roads" || text.includes("road") || text.includes("bypass") || text.includes("kharanja") || text.includes("pathway")) {
    return {
      fit: true,
      reason: "FIT: Public road and link-pathway construction are fully eligible under MPLADS Infrastructure guidelines.",
    };
  }
  if (category === "Water Supply" || text.includes("hand pump") || text.includes("tube well") || text.includes("drinking water") || text.includes("water tank")) {
    return {
      fit: true,
      reason: "FIT: Clean drinking water installations, hand pumps, and tube wells are priority areas under MPLADS Section 3.1.",
    };
  }
  if (category === "Sanitation" || text.includes("drain") || text.includes("sewer") || text.includes("public toilet") || text.includes("dustbin")) {
    return {
      fit: true,
      reason: "FIT: Public sanitation, community toilets, and common drainage building are eligible public health projects.",
    };
  }
  if (category === "Education" || text.includes("school classroom") || text.includes("library") || text.includes("government school")) {
    return {
      fit: true,
      reason: "FIT: Construction of classrooms, libraries, or toilets in government-aided schools is eligible.",
    };
  }
  if (category === "Electricity" || text.includes("solar lamp") || text.includes("streetlight") || text.includes("transformer")) {
    return {
      fit: true,
      reason: "FIT: Installation of street lighting, solar lamps, and electricity grid assets is eligible for community benefit.",
    };
  }

  return {
    fit: true,
    reason: "FIT: General public asset creation project. Fits primary guidelines for community benefit works.",
  };
}

/**
 * Checks for spam or coordinated submission patterns (same phone, or repeated duplicate texts)
 */
export function detectSpamCampaign(
  target: { title: string; description: string; citizenPhone?: string; ward: string },
  allComplaints: Complaint[]
): { score: number; reason: string } {
  let spamScore = 0;
  const reasons: string[] = [];

  // 1. Phone number submission frequency
  if (target.citizenPhone) {
    const fromSamePhone = allComplaints.filter(
      (c) => c.citizenPhone === target.citizenPhone
    ).length;
    if (fromSamePhone >= 3) {
      spamScore += 40;
      reasons.push(`Frequent submissions (${fromSamePhone}) from the same phone number`);
    }
  }

  // 2. Exact or highly similar description matches in same ward
  const similarTextCount = allComplaints.filter((c) => {
    const sim = calculateJaccardSimilarity(c.description, target.description);
    return sim > 0.85 && c.ward === target.ward;
  }).length;

  if (similarTextCount >= 2) {
    spamScore += 50;
    reasons.push(`Coordinated text copy detected: ${similarTextCount} near-identical descriptions submitted in this ward`);
  } else if (similarTextCount === 1) {
    spamScore += 20;
    reasons.push("Description matches another complaint in this ward");
  }

  if (spamScore === 0) {
    return { score: 5, reason: "Spam Risk: Low (Unique complaint profile)" };
  }

  return {
    score: Math.min(100, spamScore),
    reason: `Spam Risk: High (Flags: ${reasons.join("; ")})`,
  };
}

/**
 * Computes an explainable priority score (0-100) for a complaint.
 */
export function scoreComplaint(
  target: Pick<Complaint, "title" | "description" | "category" | "ward" | "isSilentZone" | "citizenPhone">,
  allComplaints: Complaint[]
): ScoreBreakdown {
  const reasons: string[] = [];

  // Run MPLADS and Spam evaluation
  const { fit: isMpladsFit, reason: mpladsReason } = checkMpladsEligibility(
    target.title,
    target.description,
    target.category
  );
  const { score: spamScore, reason: spamReason } = detectSpamCampaign(target, allComplaints);

  // Base score from category weight
  const categoryWeight = CATEGORY_WEIGHT[target.category] ?? 3;
  let score = categoryWeight * 6; // base, out of 60
  reasons.push(`${target.category} carries a base urgency weight of ${categoryWeight}/10`);

  // Cluster calculations based on semantic text similarity (Jaccard > 0.5)
  const similarComplaints = allComplaints.filter(
    (c) =>
      c.ward === target.ward &&
      c.category === target.category &&
      (calculateJaccardSimilarity(c.description, target.description) > 0.45 || 
       calculateJaccardSimilarity(c.title, target.title) > 0.45)
  );

  const duplicates = similarComplaints.length;
  let duplicateClusterId: string | undefined = undefined;

  // Link to existing cluster if similarity is very high (>0.6)
  const closestMatch = similarComplaints.find(
    (c) => calculateJaccardSimilarity(c.description, target.description) > 0.6
  );
  if (closestMatch) {
    duplicateClusterId = closestMatch.duplicateClusterId || closestMatch.id;
  }

  const clusterBonus = Math.min(duplicates, 5) * 4;
  if (clusterBonus > 0) {
    score += clusterBonus;
    reasons.push(`${duplicates + 1} semantically related complaints in ${target.ward} confirm high local demand`);
  }

  // Silent zone bonus
  if (target.isSilentZone) {
    score += 15;
    reasons.push(`${target.ward} is a flagged silent zone — low reporting volume, high deprivation bonus (+15)`);
  }

  // Deduct score if spam risk is very high
  if (spamScore >= 60) {
    score = Math.max(5, score - 30);
    reasons.push("Priority score penalized due to high probability of coordinated spam/bot campaign (-30)");
  }

  score = Math.max(5, Math.min(100, Math.round(score)));

  return {
    score,
    reasons,
    spamScore,
    spamReason,
    isMpladsFit,
    mpladsReason,
    duplicateClusterId,
  };
}
