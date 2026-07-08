import dynamic from 'next/dynamic';
import { PrismaClient, Cluster, Submission, ProjectRecommendation } from '@prisma/client';
import { Users, AlertTriangle, ShieldAlert, Map as MapIcon, ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

import MapWrapper from '@/components/MapWrapper';

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  // Fetch data from DB
  const totalSubmissions = await prisma.submission.count();
  const spamCount = await prisma.submission.count({ where: { isSpam: true } });
  const clusters = await prisma.cluster.findMany({ include: { submissions: true }, orderBy: { urgencyScore: 'desc' } });
  const recommendations = await prisma.projectRecommendation.findMany({ orderBy: { sroiScore: 'desc' }, take: 3 });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Constituency Command Center</h1>
          <p className="text-zinc-500 mt-1">Real-time analysis of citizen demands and AI-ranked priorities.</p>
        </div>
        <div className="text-sm font-medium px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          AI Engine Active
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-6 bg-white border rounded-xl shadow-sm">
          <div className="flex items-center gap-3 text-zinc-500 mb-2"><Users className="w-5 h-5 text-blue-600" /> Total Submissions</div>
          <div className="text-3xl font-bold">{totalSubmissions}</div>
        </div>
        <div className="p-6 bg-white border rounded-xl shadow-sm">
          <div className="flex items-center gap-3 text-zinc-500 mb-2"><AlertTriangle className="w-5 h-5 text-orange-500" /> Active Clusters</div>
          <div className="text-3xl font-bold">{clusters.length}</div>
        </div>
        <div className="p-6 bg-white border rounded-xl shadow-sm">
          <div className="flex items-center gap-3 text-zinc-500 mb-2"><ShieldAlert className="w-5 h-5 text-red-500" /> Spam Flagged</div>
          <div className="text-3xl font-bold">{spamCount}</div>
        </div>
        <div className="p-6 bg-white border rounded-xl shadow-sm bg-zinc-50">
          <div className="flex items-center gap-3 text-zinc-500 mb-2"><MapIcon className="w-5 h-5 text-zinc-400" /> Silent Zones</div>
          <div className="text-3xl font-bold">1</div>
          <p className="text-xs text-zinc-400 mt-1">Low digital footprint areas</p>
        </div>
      </div>

      {/* Main Grid: Map & Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Map */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Demand Hotspot Map</h2>
            <div className="flex gap-2">
              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded border border-red-200">Critical Heat</span>
              <span className="px-2 py-1 bg-zinc-200 text-zinc-700 text-xs rounded border border-zinc-300 border-dashed">Silent Zone</span>
            </div>
          </div>
          <MapWrapper />
        </div>

        {/* Right Column: Emerging Clusters */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Emerging Issue Clusters</h2>
          <div className="flex flex-col gap-3">
            {clusters.map((cluster: Cluster & { submissions: Submission[] }) => (
              <div key={cluster.id} className="p-4 bg-white border rounded-xl shadow-sm hover:border-black transition-colors cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-sm leading-tight">{cluster.title}</h3>
                  <span className="text-xs font-bold px-2 py-0.5 bg-red-50 text-red-600 rounded">
                    Score: {cluster.urgencyScore}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>📍 {cluster.affectedLocality}</span>
                  <span>{cluster.submissions.length} reports</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Project Recommendations */}
      <div className="space-y-4 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-600" /> AI Priority Recommendations</h2>
          <Link href="/projects" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            View all projects & comparisons <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec: ProjectRecommendation) => (
            <div key={rec.id} className="p-5 bg-white border rounded-xl shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{rec.title}</h3>
                  <div className="text-sm text-zinc-500 mt-1">📍 {rec.targetLocality}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">SROI Score</div>
                  <div className="text-2xl font-black text-black">{rec.sroiScore}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <span className="text-zinc-500">Matched Scheme:</span>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-medium rounded border border-blue-100">{rec.matchedScheme}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
