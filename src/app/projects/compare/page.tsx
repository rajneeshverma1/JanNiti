import { PrismaClient } from '@prisma/client';
import { Scale, CheckCircle2, XCircle, ArrowLeft, ArrowRight, ShieldCheck, Coins, Users2, Layers } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export default async function CompareProjects() {
  // Fetch top 2 recommendations from SQLite dynamically
  const recommendations = await prisma.projectRecommendation.findMany({
    orderBy: { sroiScore: 'desc' },
    take: 2
  });

  const projectA = recommendations[0] || {
    id: "mock-a",
    title: "Solar Water Pumping System",
    category: "Water",
    sroiScore: 94,
    estimatedCost: "₹45 Lakhs",
    estimatedBeneficiaries: 2500,
    matchedScheme: "Jal Jeevan Mission",
    rationale: "Addresses a critical, recurring shortage reported by 85+ residents. Immediate impact on health and agriculture."
  };

  const projectB = recommendations[1] || {
    id: "mock-b",
    title: "New Community Hall",
    category: "Infrastructure",
    sroiScore: 62,
    estimatedCost: "₹50 Lakhs",
    estimatedBeneficiaries: 800,
    matchedScheme: "MPLADS",
    rationale: "While highly requested by a specific local committee (suspected campaign amplification), it lacks critical survival necessity compared to water infrastructure."
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6">
        <Link 
          href="/projects" 
          className="text-xs font-bold text-zinc-500 hover:text-zinc-950 flex items-center gap-2 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> 
          <span>Back to Priority Pipeline</span>
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 flex items-center gap-3">
          <Scale className="w-8 h-8 text-indigo-650" />
          <span>Project Trade-off Analysis</span>
        </h1>
        <p className="text-zinc-500 text-sm mt-2">
          Explainable AI: Understanding why Candidate A takes precedence over Candidate B in funding prioritization.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Project A - Recommended */}
        <div className="border-2 border-indigo-600 rounded-2xl overflow-hidden shadow-md relative bg-white flex flex-col justify-between">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-black px-3.5 py-1.5 rounded-bl-xl tracking-wider">
            RECOMMENDED PRIORITY
          </div>
          
          <div className="p-6 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-extrabold text-indigo-600 tracking-wider uppercase mb-1">Priority Candidate A</div>
                <h2 className="text-2xl font-extrabold text-zinc-900 leading-tight">{projectA.title}</h2>
                <div className="text-xs text-zinc-400 font-semibold mt-1 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-zinc-400" /> Sector: {projectA.category}</div>
              </div>

              <div className="flex justify-between items-end py-4 border-y border-zinc-100">
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">SROI SCORE</div>
                  <div className="text-5xl font-black text-zinc-950 tracking-tighter">{projectA.sroiScore}</div>
                </div>
                <div className="text-right space-y-1 text-xs text-zinc-505 font-bold">
                  <div className="flex items-center justify-end gap-1"><Coins className="w-3.5 h-3.5 text-zinc-450" /> Cost: {projectA.estimatedCost}</div>
                  <div className="flex items-center justify-end gap-1"><Users2 className="w-3.5 h-3.5 text-zinc-450" /> Impact: {projectA.estimatedBeneficiaries} pax</div>
                  <div className="text-indigo-600 font-black">{projectA.matchedScheme || 'General Funding'}</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <h3 className="font-extrabold text-xs text-zinc-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 
                  <span>AI Primary Rationale</span>
                </h3>
                <p className="text-zinc-650 text-sm leading-relaxed bg-zinc-50 p-4 rounded-xl border border-zinc-200 font-medium">
                  {projectA.rationale}
                </p>
              </div>
            </div>

            {projectA.id && !projectA.id.startsWith('mock') && (
              <div className="pt-6">
                <Link 
                  href={`/projects/${projectA.id}`} 
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-zinc-950 text-white text-xs font-bold rounded-xl hover:bg-zinc-800 transition-colors shadow"
                >
                  <span>Generate Candidate A DPR</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Project B - Deferred */}
        <div className="border border-zinc-200 rounded-2xl overflow-hidden shadow-sm bg-white flex flex-col justify-between hover:border-zinc-500 transition-colors duration-300">
          <div className="p-6 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-extrabold text-zinc-400 tracking-wider uppercase mb-1">Deferred Candidate B</div>
                <h2 className="text-2xl font-extrabold text-zinc-900 leading-tight">{projectB.title}</h2>
                <div className="text-xs text-zinc-400 font-semibold mt-1 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-zinc-400" /> Sector: {projectB.category}</div>
              </div>

              <div className="flex justify-between items-end py-4 border-y border-zinc-100">
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">SROI SCORE</div>
                  <div className="text-5xl font-black text-zinc-400 tracking-tighter">{projectB.sroiScore}</div>
                </div>
                <div className="text-right space-y-1 text-xs text-zinc-505 font-bold">
                  <div className="flex items-center justify-end gap-1"><Coins className="w-3.5 h-3.5 text-zinc-455" /> Cost: {projectB.estimatedCost}</div>
                  <div className="flex items-center justify-end gap-1"><Users2 className="w-3.5 h-3.5 text-zinc-455" /> Impact: {projectB.estimatedBeneficiaries} pax</div>
                  <div className="text-orange-600 font-black">{projectB.matchedScheme || 'MPLADS (Limits Discretionary)'}</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <h3 className="font-extrabold text-xs text-zinc-900 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-red-500" /> 
                  <span>De-prioritization Reason</span>
                </h3>
                <p className="text-zinc-650 text-sm leading-relaxed bg-zinc-50 p-4 rounded-xl border border-zinc-200 font-medium">
                  {projectB.rationale}
                </p>
              </div>
            </div>

            {projectB.id && !projectB.id.startsWith('mock') && (
              <div className="pt-6">
                <Link 
                  href={`/projects/${projectB.id}`} 
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-white text-zinc-950 border border-zinc-200 hover:border-zinc-950 text-xs font-bold rounded-xl transition-colors shadow-sm"
                >
                  <span>Generate Candidate B DPR</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Dynamic Comparison Matrix */}
      <section className="space-y-4 pt-6 border-t border-zinc-200">
        <h2 className="text-xl font-extrabold text-zinc-900 flex items-center gap-2">
          <ShieldCheck className="w-5.5 h-5.5 text-indigo-650" />
          <span>Decision Score Breakdown</span>
        </h2>
        
        <div className="border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs font-semibold text-zinc-600 border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-800 uppercase tracking-wider text-[10px]">
                <th className="p-4">Prioritization Metric</th>
                <th className="p-4">{projectA.title} (A)</th>
                <th className="p-4">{projectB.title} (B)</th>
                <th className="p-4">AI Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-150">
              <tr className="hover:bg-zinc-50/50">
                <td className="p-4 font-bold text-zinc-900">SROI Planning Score</td>
                <td className="p-4 text-indigo-700 font-black">{projectA.sroiScore} / 100</td>
                <td className="p-4 text-zinc-500 font-black">{projectB.sroiScore} / 100</td>
                <td className="p-4 text-emerald-700 font-extrabold">+{projectA.sroiScore - projectB.sroiScore} points (A)</td>
              </tr>
              <tr className="hover:bg-zinc-50/50">
                <td className="p-4 font-bold text-zinc-900">Demographic Impact (Beneficiaries)</td>
                <td className="p-4 text-zinc-900">{projectA.estimatedBeneficiaries} constituents</td>
                <td className="p-4 text-zinc-900">{projectB.estimatedBeneficiaries} constituents</td>
                <td className="p-4 text-emerald-700 font-extrabold">+{projectA.estimatedBeneficiaries - projectB.estimatedBeneficiaries} pax (A)</td>
              </tr>
              <tr className="hover:bg-zinc-50/50">
                <td className="p-4 font-bold text-zinc-900">Estimated Cost</td>
                <td className="p-4 text-zinc-900">{projectA.estimatedCost}</td>
                <td className="p-4 text-zinc-900">{projectB.estimatedCost}</td>
                <td className="p-4 text-zinc-500">—</td>
              </tr>
              <tr className="hover:bg-zinc-50/50">
                <td className="p-4 font-bold text-zinc-900">Discretionary Fund Burden (MPLADS)</td>
                <td className="p-4 text-emerald-700 font-bold">₹0 (Matched to Government Scheme)</td>
                <td className="p-4 text-red-600 font-bold">100% (MPLADS Discretionary)</td>
                <td className="p-4 text-emerald-700 font-extrabold">Saves Discretionary Budget</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Decision Summary */}
      <div className="p-6 bg-zinc-900 text-white rounded-2xl shadow-md space-y-3">
        <h3 className="font-extrabold text-base">Executive Decision Summary</h3>
        <p className="text-zinc-400 text-xs leading-relaxed max-w-3xl">
          Funding **{projectA.title}** via the **{projectA.matchedScheme || 'Government Scheme'}** preserves the MP's discretionary MPLADS funds, achieves a higher constituent impact ratio, and addresses a verified local deficit. Candidate B is deferred for future budgeting.
        </p>
      </div>

    </div>
  );
}
