import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
import { Target, ArrowRight, Scale, MapPin, Layers, Coins, Users2, ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export default async function ProjectsList() {
  const recommendations = await prisma.projectRecommendation.findMany({
    orderBy: { sroiScore: 'desc' }
  });

  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">AI Priority Engine</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Project Priorities Pipeline</h1>
          <p className="text-zinc-500 text-sm">Development works ranked by Social Return on Investment (SROI) and scheme compatibility.</p>
        </div>
        <Link 
          href="/projects/compare" 
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-850 rounded-lg text-xs font-semibold shadow-sm transition-all"
        >
          <Scale className="w-4 h-4" />
          <span>Compare Key Projects</span>
        </Link>
      </div>

      {/* Project Recommendation List */}
      <div className="space-y-6">
        {recommendations.length === 0 ? (
          <div className="p-16 border border-dashed rounded-2xl text-center text-zinc-400 space-y-2">
            <Target className="w-10 h-10 mx-auto text-zinc-300 animate-bounce" />
            <p className="text-sm font-semibold">No project recommendations generated yet.</p>
          </div>
        ) : (
          recommendations.map((rec, index) => {
            const isHighSroi = rec.sroiScore >= 90;
            return (
              <div 
                key={rec.id} 
                className="p-6 bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl shadow-sm hover:shadow transition-all duration-300 flex flex-col md:flex-row gap-6 md:items-center group"
              >
                {/* Ranking circle */}
                <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 text-white text-xl font-black shadow-inner">
                  #{index + 1}
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-extrabold text-zinc-900 group-hover:text-indigo-600 transition-colors leading-tight">
                        {rec.title}
                      </h2>
                      <div className="text-xs text-zinc-400 font-semibold flex items-center gap-4 mt-1.5">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {rec.targetLocality}
                        </span>
                        <span className="flex items-center gap-1 capitalize">
                          <Layers className="w-3.5 h-3.5" />
                          {rec.category}
                        </span>
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider">SROI Score</div>
                      <div className="flex items-baseline sm:justify-end gap-1">
                        <span className="text-2xl font-black text-zinc-950">{rec.sroiScore}</span>
                        <span className="text-xs text-zinc-400">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary / Rationale */}
                  <p className="text-zinc-650 text-sm leading-relaxed max-w-3xl">
                    {rec.rationale}
                  </p>
                  
                  {/* Dynamic Progress Bar for SROI */}
                  <div className="w-full bg-zinc-100 rounded-full h-1 overflow-hidden">
                    <div 
                      className={`h-1 rounded-full ${isHighSroi ? 'bg-indigo-600' : 'bg-zinc-700'}`} 
                      style={{ width: `${rec.sroiScore}%` }}
                    ></div>
                  </div>

                  {/* Badges footer */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold rounded-lg flex items-center gap-1 shadow-sm">
                        <Coins className="w-3.5 h-3.5" />
                        <span>Scheme: {rec.matchedScheme || 'General Funding'}</span>
                      </span>
                      <span className="px-2.5 py-1 bg-zinc-100 text-zinc-800 border border-zinc-200 font-bold rounded-lg flex items-center gap-1 shadow-sm">
                        <span>Est. Cost: {rec.estimatedCost}</span>
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-50/70 text-emerald-800 border border-emerald-100 font-bold rounded-lg flex items-center gap-1 shadow-sm">
                        <Users2 className="w-3.5 h-3.5" />
                        <span>{rec.estimatedBeneficiaries} Beneficiaries</span>
                      </span>
                    </div>
                    
                    <Link 
                      href={`/projects/${rec.id}`} 
                      className="inline-flex items-center gap-1 text-xs font-bold text-zinc-950 hover:underline group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>View DPR Draft</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
