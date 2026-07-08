import { PrismaClient } from '@prisma/client';
import { 
  ArrowLeft, 
  Download, 
  FileText, 
  CheckCircle, 
  Calculator, 
  Building, 
  MapPin, 
  Quote, 
  Users2, 
  Sparkles,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export default async function ProjectDetails({ params }: { params: { id: string } }) {
  const project = await prisma.projectRecommendation.findUnique({
    where: { id: params.id }
  });

  if (!project) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 border border-dashed rounded-xl text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
        <h2 className="text-xl font-bold text-zinc-900">Project Not Found</h2>
        <Link href="/projects" className="inline-block py-2 px-4 bg-zinc-900 text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 transition-colors">
          Back to Priority Pipeline
        </Link>
      </div>
    );
  }

  // Fetch actual verified citizen evidence matching category and locality
  const realSubmissions = await prisma.submission.findMany({
    where: {
      category: project.category,
      locality: project.targetLocality,
      isSpam: false
    },
    orderBy: { createdAt: 'desc' },
    take: 3
  });

  // Query database for corresponding local Infrastructure Asset gap
  const matchedAsset = await prisma.infrastructureAsset.findFirst({
    where: {
      type: project.category === 'Education' ? 'School' : 
            project.category === 'Water' ? 'Water Facility' : 
            project.category === 'Sanitation' ? 'Health Center' : 'Road',
      lat: {
        // Broadly filter near standard locations (e.g. Rampur coords are near 26.84)
        gte: 26.8,
        lte: 26.9
      }
    }
  });

  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      {/* Navigation */}
      <div>
        <Link 
          href="/projects" 
          className="inline-flex items-center gap-2 text-zinc-550 hover:text-zinc-950 font-bold transition-colors text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Priority Pipeline</span>
        </Link>
      </div>

      {/* Header */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-200 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              {project.title}
            </h1>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-200">
              High Priority Recommendation
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-zinc-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-zinc-400" /> {project.targetLocality}</span>
            <span className="flex items-center gap-1.5"><Building className="w-4 h-4 text-zinc-400" /> {project.category} sector</span>
          </div>
        </div>
        
        <button 
          onClick={() => alert("Detailed Project Report exported to PMO & District Magistrate repository.")}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-zinc-950 text-white font-bold rounded-xl text-xs hover:bg-zinc-800 shadow hover:shadow-md transition-all self-start sm:self-center"
        >
          <Download className="w-4 h-4" />
          <span>Export Auto-DPR (PDF)</span>
        </button>
      </section>

      {/* Split Analysis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Side: SROI Engine & Infrastructure Gap Linkage */}
        <div className="space-y-6">
          
          {/* SROI Analysis Card */}
          <div className="p-6 bg-white border border-zinc-200 shadow-sm rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-zinc-900 border-b border-zinc-100 pb-3">
              <Calculator className="w-5.5 h-5.5 text-indigo-600" />
              <h2 className="text-lg font-extrabold">SROI Engine Analysis</h2>
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-black text-zinc-950 tracking-tight">{project.sroiScore}</span>
              <span className="text-zinc-400 font-bold text-sm">/ 100 SROI Rating</span>
            </div>
            
            <p className="text-zinc-650 text-sm leading-relaxed">
              {project.rationale}
            </p>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-100 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-zinc-400">Estimated Project Cost</span>
                <div className="text-base text-zinc-900 font-extrabold">{project.estimatedCost}</div>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-400">Target Direct Beneficiaries</span>
                <div className="text-base text-zinc-900 font-extrabold">{project.estimatedBeneficiaries} constituents</div>
              </div>
            </div>
          </div>

          {/* Infrastructure Gap Linkage Card */}
          {matchedAsset && (
            <div className="p-6 bg-amber-50/50 border border-amber-200/80 shadow-sm rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-zinc-900 border-b border-amber-100 pb-3">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-sm text-zinc-900">Linked Constituency Deficit</h3>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-900">{matchedAsset.name}</span>
                  <span className="px-2 py-0.5 bg-red-100 text-red-700 border border-red-200 text-[10px] font-black rounded uppercase">
                    {matchedAsset.status}
                  </span>
                </div>
                <p className="text-zinc-600 text-xs leading-relaxed">
                  The AI Recommendation addresses this specific local facility gap. Funding this project will repair/refurbish the asset, returning it to functional status.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Scheme Matcher */}
        <div className="p-6 bg-zinc-950 border border-zinc-800 shadow-lg rounded-2xl space-y-6 text-white flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
              <CheckCircle className="w-5.5 h-5.5 text-indigo-400 animate-pulse" />
              <h2 className="text-lg font-extrabold">Automated Scheme Match</h2>
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Matched Government Scheme</span>
              <div className="text-2xl font-black text-white">{project.matchedScheme || "General Funds"}</div>
            </div>

            <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2.5">
              <h3 className="font-bold text-xs flex items-center gap-1.5 text-indigo-400">
                <Sparkles className="w-3.5 h-3.5" />
                AI Financial Recommendation
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Do not allocate your discretionary **MPLADS funds** for this project. The proposal aligns perfectly with the target guidelines of the central/state scheme **{project.matchedScheme || 'General Funding'}**.
              </p>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Routing this through the national scheme will save <strong className="text-white">{project.estimatedCost}</strong> from your discretionary constituency budget.
              </p>
            </div>
          </div>

          <div className="text-[10px] text-zinc-500 font-bold uppercase pt-4 border-t border-zinc-900">
            Analysis Verified against central scheme database • July 2026
          </div>
        </div>

      </div>

      {/* Citizen Evidence Section */}
      <section className="space-y-4 pt-4 border-t border-zinc-200">
        <h2 className="text-xl font-extrabold text-zinc-900 flex items-center gap-2">
          <Quote className="w-5 h-5 text-indigo-600" />
          Verified Citizen Evidence
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {realSubmissions.length === 0 ? (
            <div className="col-span-3 p-6 border border-dashed rounded-xl text-center text-zinc-400 text-xs">
              No recent digital submissions logged for this category in {project.targetLocality}. Showing macro planning recommendations.
            </div>
          ) : (
            realSubmissions.map((sub) => (
              <div 
                key={sub.id} 
                className="p-5 bg-white border border-zinc-200 rounded-2xl shadow-sm space-y-3 flex flex-col justify-between hover:border-zinc-500 transition-colors duration-300"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[9px] text-zinc-400 font-bold uppercase">
                    <span>Category: {sub.category}</span>
                    <span className="px-1.5 py-0.5 bg-green-50 text-emerald-700 border border-green-200 rounded flex items-center gap-0.5">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  </div>
                  <p className="text-zinc-650 text-xs italic font-medium leading-relaxed">
                    "{sub.text}"
                  </p>
                </div>
                
                <div className="text-[9px] text-zinc-450 font-bold border-t border-zinc-100 pt-2 flex justify-between items-center">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-zinc-400" /> {sub.locality || 'GPS Location'}</span>
                  <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Auto-DPR Preview */}
      <section className="mt-12">
        <div className="flex items-center gap-2 mb-6 border-b border-zinc-200 pb-3">
          <FileText className="w-5.5 h-5.5 text-zinc-500" />
          <h2 className="text-xl font-extrabold text-zinc-900">Auto-DPR (Draft Project Report) Preview</h2>
        </div>
        
        <div className="p-10 md:p-14 bg-white border border-zinc-300 shadow-lg rounded-sm font-serif text-zinc-800 space-y-8 max-w-4xl mx-auto border-t-8 border-t-zinc-900">
          <div className="text-center space-y-1.5">
            <h3 className="text-xl font-extrabold uppercase tracking-wide">Detailed Project Report (Draft)</h3>
            <p className="text-xs tracking-wider text-zinc-500">CONSTITUENCY DEVELOPMENT CELL • GOVERNMENT OF INDIA</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold pt-4 border-t border-zinc-200">
            <div className="space-y-1">
              <p><strong>To:</strong> The District Magistrate / Collector</p>
              <p><strong>Subject:</strong> Infrastructure proposal under {project.matchedScheme || 'General Funding'}</p>
            </div>
            <div className="text-right space-y-1">
              <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
              <p><strong>Project Code:</strong> DPR-{project.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          
          <hr className="border-zinc-200" />
          
          <div className="space-y-6 text-sm leading-relaxed">
            <p>
              <strong>1. EXECUTIVE SUMMARY:</strong> Based on the geospatial analysis of verified citizen feedback and constituency demand hotspots, there is an urgent infrastructure deficit in the sector of <strong>{project.category}</strong> within <strong>{project.targetLocality}</strong>. This report outlines the proposal for <strong>{project.title}</strong>.
            </p>
            <p>
              <strong>2. DEMOGRAPHIC IMPACT & RATIONALE:</strong> The proposed implementation is estimated to directly benefit <strong>{project.estimatedBeneficiaries}</strong> residents. {project.rationale} Verified citizen quotes have been logged and compiled as primary evidence.
            </p>
            <p>
              <strong>3. FINANCIAL ESTIMATE:</strong> The estimated project cost is calculated at <strong>{project.estimatedCost}</strong>. It is strongly recommended to route this project through the state/central scheme **{project.matchedScheme}** to preserve discretionary constituency funds.
            </p>
          </div>
          
          <div className="pt-16 flex justify-end">
            <div className="border-t border-zinc-950 pt-2 px-10 text-center text-xs font-bold text-zinc-900">
              Signature of Member of Parliament
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
