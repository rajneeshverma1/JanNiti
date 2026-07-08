import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
import { Target, ArrowRight, Scale } from 'lucide-react';

const prisma = new PrismaClient();

export default async function ProjectsList() {
  const recommendations = await prisma.projectRecommendation.findMany({
    orderBy: { sroiScore: 'desc' }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      <div className="flex justify-between items-end border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Project Priorities</h1>
          <p className="text-zinc-500 mt-1">Development works ranked by Social Return on Investment (SROI).</p>
        </div>
        <Link href="/projects/compare" className="flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 border rounded-lg text-sm font-medium transition-colors">
          <Scale className="w-4 h-4" />
          Compare Projects
        </Link>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={rec.id} className="p-6 bg-white border rounded-xl shadow-sm hover:border-black transition-all flex flex-col md:flex-row gap-6 md:items-center">
            
            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-zinc-50 border-2 border-zinc-100 text-xl font-black">
              #{index + 1}
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold">{rec.title}</h2>
                  <div className="text-sm text-zinc-500 flex gap-4 mt-1">
                    <span>📍 {rec.targetLocality}</span>
                    <span className="capitalize">📂 {rec.category}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">SROI Score</div>
                  <div className="text-2xl font-black text-black">{rec.sroiScore} <span className="text-sm font-normal text-zinc-400">/ 100</span></div>
                </div>
              </div>

              <p className="text-sm text-zinc-600 line-clamp-2">{rec.rationale}</p>
              
              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded border border-blue-100">
                    Scheme: {rec.matchedScheme || 'N/A'}
                  </span>
                  <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded border border-green-100">
                    Est. Cost: {rec.estimatedCost}
                  </span>
                  <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded border border-purple-100">
                    {rec.estimatedBeneficiaries} Beneficiaries
                  </span>
                </div>
                
                <Link href={`/projects/${rec.id}`} className="text-sm font-semibold text-black hover:underline flex items-center gap-1">
                  View Rationale & Auto-DPR <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
