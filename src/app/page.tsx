import { PrismaClient, Cluster, Submission, ProjectRecommendation } from '@prisma/client';
import { 
  Users, 
  AlertTriangle, 
  ShieldAlert, 
  Map as MapIcon, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  ChevronRight, 
  Sparkles,
  Inbox,
  AlertOctagon,
  TrendingUp,
  Sliders,
  Calendar,
  Layers,
  ArrowUpRight,
  MapPin
} from 'lucide-react';
import Link from 'next/link';
import MapWrapper from '@/components/MapWrapper';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  // Fetch dynamic data from SQLite
  const totalSubmissions = await prisma.submission.count();
  const spamCount = await prisma.submission.count({ where: { isSpam: true } });
  
  const clusters = await prisma.cluster.findMany({ 
    include: { submissions: true }, 
    orderBy: { urgencyScore: 'desc' } 
  });
  
  const recommendations = await prisma.projectRecommendation.findMany({ 
    orderBy: { sroiScore: 'desc' }, 
    take: 3 
  });

  const submissions = await prisma.submission.findMany({
    where: { isSpam: false },
    orderBy: { createdAt: 'desc' },
    take: 30
  });

  const infrastructureAssets = await prisma.infrastructureAsset.findMany();

  // Find recent submissions to display in feed
  const recentFeed = submissions.slice(0, 5);

  // Dynamic Sector Distribution calculation
  const totalValids = submissions.length || 1;
  const sectors = [
    { name: 'Water Resources', key: 'Water', color: 'bg-blue-600', text: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Public Education', key: 'Education', color: 'bg-purple-600', text: 'text-purple-600', bg: 'bg-purple-50' },
    { name: 'Infrastructure & Roads', key: 'Infrastructure', color: 'bg-amber-600', text: 'text-amber-600', bg: 'bg-amber-50' },
    { name: 'Sanitation & Health', key: 'Sanitation', color: 'bg-emerald-600', text: 'text-emerald-600', bg: 'bg-emerald-50' },
  ].map(sec => {
    const count = submissions.filter(s => s.category === sec.key).length;
    const percentage = Math.round((count / totalValids) * 100);
    return { ...sec, count, percentage };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      
      {/* Dynamic Radar Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-zinc-200 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-650"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-650">Constituency Command Platform</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-zinc-950">
            Constituency Dashboard
          </h1>
          <p className="text-zinc-550 text-sm max-w-3xl leading-relaxed">
            Consolidating voice transcripts, text grievances, and vision payloads. Cross-referencing citizen needs against local infrastructure gaps to generate prioritized development plans.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold text-white shadow-md">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>AI Copilot Engine v1.2</span>
          </div>
          <Link 
            href="/submit" 
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-zinc-950 border border-zinc-200 hover:border-zinc-950 rounded-xl text-xs font-bold shadow-sm hover:shadow transition-all hover:translate-y-[-1px] duration-200"
          >
            <span>Citizen Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Feedback */}
        <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-305 flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Total Representations</span>
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <div className="text-4xl font-black text-zinc-950 tracking-tight">{totalSubmissions}</div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 self-start w-fit">
              <TrendingUp className="w-3 h-3" />
              <span>+18% from last month</span>
            </div>
          </div>
        </div>

        {/* Emerging Clusters */}
        <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-305 flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Thematic Clusters</span>
            <div className="p-2 bg-orange-50 text-orange-700 rounded-xl border border-orange-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <div className="text-4xl font-black text-zinc-950 tracking-tight">{clusters.length}</div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-100 self-start w-fit animate-pulse">
              <span>2 critical status</span>
            </div>
          </div>
        </div>

        {/* Spam Filtered */}
        <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-305 flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Spam Shield</span>
            <div className="p-2 bg-red-50 text-red-700 rounded-xl border border-red-100">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <div className="text-4xl font-black text-zinc-950 tracking-tight">{spamCount}</div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded-md border border-zinc-200 self-start w-fit">
              <span>99.4% filter accuracy</span>
            </div>
          </div>
        </div>

        {/* Silent Zones */}
        <div className="p-6 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Constituency Silent Zones</span>
            <div className="p-2 bg-zinc-800 text-zinc-300 rounded-xl border border-zinc-700">
              <MapIcon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <div className="text-4xl font-black text-white tracking-tight">1</div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 self-start w-fit">
              <span>Action recommended</span>
            </div>
          </div>
        </div>
      </div>

      {/* Map, Sectors, and Clusters Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Map and Sector Distribution (8 Columns) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Map Frame */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-200 pb-3">
              <div>
                <h2 className="text-xl font-black text-zinc-950">Constituency Hotspots Map</h2>
                <p className="text-xs text-zinc-500">Mapping live complaints against public infrastructure assets</p>
              </div>
              
              {/* Custom Legend */}
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-md">Urgent Issues</span>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md">Grievance Pin</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">Functional Asset</span>
              </div>
            </div>
            
            <div className="border border-zinc-200 rounded-2xl overflow-hidden shadow-sm hover:border-zinc-900 transition-colors duration-300">
              <MapWrapper 
                clusters={clusters} 
                submissions={submissions} 
                infrastructureAssets={infrastructureAssets} 
              />
            </div>
          </div>

          {/* Sector Distribution Panel */}
          <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-zinc-100 pb-3">
              <Sliders className="w-5 h-5 text-indigo-650" />
              <h3 className="font-extrabold text-base text-zinc-950">Thematic Sector Distribution</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {sectors.map((sec) => (
                <div key={sec.key} className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-zinc-700">{sec.name}</span>
                    <span className={`${sec.text} ${sec.bg} px-2 py-0.5 rounded border border-zinc-100`}>
                      {sec.count} grievances ({sec.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 rounded-full h-2.5 overflow-hidden">
                    <div className={`h-2.5 rounded-full ${sec.color}`} style={{ width: `${sec.percentage}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Emerging Clusters Sidebar (4 Columns) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-zinc-200 pb-3">
            <h2 className="text-xl font-black text-zinc-950">Emerging Issue Clusters</h2>
            <p className="text-xs text-zinc-500">Thematic groups requiring funding intervention</p>
          </div>
          
          <div className="flex flex-col gap-4 max-h-[640px] overflow-y-auto pr-1">
            {clusters.length === 0 ? (
              <div className="p-12 border border-dashed rounded-2xl text-center text-zinc-400 space-y-2">
                <Inbox className="w-8 h-8 mx-auto text-zinc-300" />
                <p className="text-xs font-semibold">No issues clustered yet</p>
              </div>
            ) : (
              clusters.map((cluster: Cluster & { submissions: Submission[] }) => {
                const isCritical = cluster.urgencyScore >= 80;
                return (
                  <div 
                    key={cluster.id} 
                    className="p-5 bg-white border border-zinc-200 hover:border-zinc-900 rounded-2xl shadow-sm transition-all duration-300 space-y-3"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className={`inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                          cluster.category === 'Water' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                          cluster.category === 'Education' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                          cluster.category === 'Infrastructure' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                          'bg-zinc-50 text-zinc-800 border-zinc-200'
                        }`}>
                          {cluster.category}
                        </span>
                        <h3 className="font-extrabold text-sm text-zinc-905 leading-snug">{cluster.title}</h3>
                      </div>
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-md border shrink-0 ${
                        isCritical ? 'bg-red-50 text-red-750 border-red-200' : 'bg-orange-50 text-orange-755 border-orange-200'
                      }`}>
                        {cluster.urgencyScore} SROI Urgency
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="w-full bg-zinc-150 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-1.5 rounded-full ${isCritical ? 'bg-red-600' : 'bg-orange-600'}`} 
                          style={{ width: `${cluster.urgencyScore}%` }}
                        ></div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-zinc-505 font-bold pt-1">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-zinc-400" /> {cluster.affectedLocality}</span>
                        <span className="text-zinc-800">{cluster.submissions.length} reports</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Recommendations & Feed Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-zinc-200">
        
        {/* Left Side: Priority Recommendations (8 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
            <div>
              <h2 className="text-xl font-black text-zinc-950 flex items-center gap-2">
                <CheckCircle2 className="w-5.5 h-5.5 text-indigo-650" />
                AI Priority Recommendations
              </h2>
              <p className="text-xs text-zinc-500">High-yield project proposals mapped to Government Schemes</p>
            </div>
            <Link 
              href="/projects" 
              className="text-xs font-bold text-indigo-650 hover:text-indigo-900 flex items-center gap-0.5 hover:underline"
            >
              <span>Explore Pipeline</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {recommendations.map((rec: ProjectRecommendation) => (
              <div 
                key={rec.id} 
                className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm flex flex-col justify-between hover:border-zinc-950 hover:shadow-md transition-all duration-300 group"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">SROI Priority</span>
                    <div className="text-right">
                      <div className="text-[9px] text-zinc-400 font-extrabold uppercase">SROI Rating</div>
                      <div className="text-2xl font-black text-zinc-950">{rec.sroiScore}</div>
                    </div>
                  </div>
                  <h3 className="font-extrabold text-base text-zinc-900 leading-tight group-hover:text-indigo-650 transition-colors">
                    {rec.title}
                  </h3>
                  <div className="text-xs text-zinc-505 font-bold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{rec.targetLocality}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs font-bold">
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg">
                    {rec.matchedScheme || 'General Funding'}
                  </span>
                  <Link 
                    href={`/projects/${rec.id}`} 
                    className="inline-flex items-center gap-0.5 text-zinc-950 hover:underline hover:translate-x-0.5 transition-transform"
                  >
                    <span>Inspect DPR</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Grievance Stream (4 Columns) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-zinc-200 pb-3">
            <h2 className="text-xl font-black text-zinc-950 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-650" />
              Live Grievance Stream
            </h2>
            <p className="text-xs text-zinc-500">Unfiltered representations hitting portal</p>
          </div>

          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
            {recentFeed.length === 0 ? (
              <div className="p-8 border border-dashed rounded-xl text-center text-zinc-400 text-xs">
                No recent representations.
              </div>
            ) : (
              recentFeed.map((sub: Submission) => {
                // Generate initials for avatar placeholder
                const initials = sub.category ? sub.category.slice(0, 2).toUpperCase() : 'GP';
                return (
                  <div 
                    key={sub.id} 
                    className="p-4 bg-white border border-zinc-200 hover:border-zinc-500 rounded-2xl text-xs space-y-3 shadow-sm hover:shadow transition-all duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-zinc-900 text-white font-extrabold text-[10px] flex items-center justify-center shadow-inner">
                          {initials}
                        </div>
                        <div className="text-[10px] font-bold text-zinc-700">{sub.category} Representation</div>
                      </div>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border uppercase ${
                        sub.severity === 'Critical' ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' :
                        sub.severity === 'High' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                        'bg-zinc-50 text-zinc-700 border-zinc-200'
                      }`}>
                        {sub.severity}
                      </span>
                    </div>
                    
                    <p className="text-zinc-650 italic font-medium leading-relaxed">
                      "{sub.text}"
                    </p>
                    
                    <div className="flex justify-between items-center text-[9px] text-zinc-450 font-bold pt-2 border-t border-zinc-100">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-zinc-405" /> {sub.locality || 'GPS Location'}</span>
                      <span className="flex items-center gap-1 text-zinc-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Warning outreach banner */}
      <div className="p-6 bg-zinc-950 border border-zinc-800 text-white rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        {/* Glow detail background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px] pointer-events-none -z-10"></div>
        
        <div className="flex gap-4 items-start">
          <div className="p-3.5 bg-zinc-900 border border-zinc-800 rounded-2xl text-amber-500 shrink-0 shadow-lg">
            <AlertOctagon className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-lg text-white">Silent Zone Alert: Shastri Nagar Area</h3>
            <p className="text-zinc-400 text-xs max-w-2xl leading-relaxed">
              Highly deprived local demographic index, but less than 5 digital submissions logged this quarter. Standard algorithm models might prioritize other well-represented areas. We suggest scheduling an on-site MP feedback camp.
            </p>
          </div>
        </div>
        
        <a 
          href="mailto:collector-constituency@gov.in?subject=Grievance%20Outreach%20Camp%20-%20Shastri%20Nagar" 
          className="inline-flex items-center gap-1 px-5 py-3 bg-white text-zinc-950 font-bold rounded-xl text-xs hover:bg-zinc-100 transition-colors shadow shrink-0"
        >
          <span>Initiate Outreach Camp</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

    </div>
  );
}
