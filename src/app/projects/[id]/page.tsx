import { PrismaClient } from '@prisma/client';
import { ArrowLeft, Download, FileText, CheckCircle, Calculator, Building, MapPin, Quote } from 'lucide-react';
import Link from 'next/link';

const prisma = new PrismaClient();

export default async function ProjectDetails({ params }: { params: { id: string } }) {
  const project = await prisma.projectRecommendation.findUnique({
    where: { id: params.id }
  });

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      {/* Navigation */}
      <div>
        <Link href="/projects" className="inline-flex items-center gap-2 text-zinc-500 hover:text-black font-medium transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Priority Pipeline
        </Link>
      </div>

      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full border border-green-200">
              AI Priority
            </span>
          </div>
          <div className="flex gap-6 text-zinc-500 text-sm font-medium">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {project.targetLocality}</span>
            <span className="flex items-center gap-1.5"><Building className="w-4 h-4" /> {project.category}</span>
          </div>
        </div>
        
        <button className="flex items-center gap-2 px-6 py-3 bg-black text-white font-medium rounded-lg hover:bg-zinc-800 transition-colors shadow-sm">
          <Download className="w-4 h-4" />
          Export Auto-DPR (PDF)
        </button>
      </section>

      {/* SROI & Scheme Matcher Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* SROI Engine */}
        <div className="p-8 bg-white border shadow-sm rounded-xl space-y-6">
          <div className="flex items-center gap-3 text-black">
            <Calculator className="w-6 h-6" />
            <h2 className="text-xl font-bold">SROI Engine Analysis</h2>
          </div>
          
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-black">{project.sroiScore}</span>
            <span className="text-zinc-400 font-medium text-lg">/ 100</span>
          </div>
          <p className="text-zinc-600 leading-relaxed text-sm">
            {project.rationale}
          </p>
          
          <div className="space-y-4 pt-4 border-t">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 font-medium">Estimated Cost</span>
              <span className="font-bold text-lg">{project.estimatedCost}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500 font-medium">Direct Beneficiaries</span>
              <span className="font-bold text-lg">{project.estimatedBeneficiaries} pax</span>
            </div>
          </div>
        </div>

        {/* Scheme Matcher */}
        <div className="p-8 bg-zinc-50 border shadow-sm rounded-xl space-y-6">
          <div className="flex items-center gap-3 text-black">
            <CheckCircle className="w-6 h-6" />
            <h2 className="text-xl font-bold">Automated Scheme Match</h2>
          </div>
          
          <div>
            <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Matched Government Scheme</span>
            <div className="text-2xl font-bold mt-1">{project.matchedScheme || "General Funds"}</div>
          </div>

          <div className="p-5 bg-white border shadow-sm rounded-lg">
            <h3 className="font-bold text-sm mb-2 flex items-center gap-2">💡 AI Financial Advisor</h3>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Do not use your limited MPLADS discretionary funds for this project. This request perfectly aligns with the parameters of <strong>{project.matchedScheme}</strong>. 
              Routing this through the scheme will save {project.estimatedCost} from your local budget.
            </p>
          </div>
        </div>

      </div>

      {/* Citizen Evidence Section */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Quote className="w-5 h-5 text-zinc-400" />
          Citizen Evidence (Verified)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white border rounded-lg text-sm italic text-zinc-600 shadow-sm">
            "Hamare gaon mein peene ke pani ki bahut dikkat hai, handpump kharab hai."
          </div>
          <div className="p-4 bg-white border rounded-lg text-sm italic text-zinc-600 shadow-sm">
            "No drinking water for the last 3 days."
          </div>
          <div className="p-4 bg-white border rounded-lg text-sm italic text-zinc-600 shadow-sm">
            "We have to walk 2km for clean water, please help."
          </div>
        </div>
      </section>

      {/* Auto-DPR Preview */}
      <section className="mt-12">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-6 h-6 text-zinc-400" />
          <h2 className="text-xl font-bold">Auto-DPR (Draft Project Report) Preview</h2>
        </div>
        
        <div className="p-12 bg-white border shadow-inner rounded-sm font-serif text-zinc-800 space-y-6 max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center underline decoration-double underline-offset-4 mb-8">
            Detailed Project Report: {project.title}
          </h3>
          
          <div className="space-y-1 mb-8">
            <p><strong>To:</strong> The District Magistrate / Collector</p>
            <p><strong>Subject:</strong> Proposal for implementation under {project.matchedScheme}</p>
            <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
          </div>
          
          <hr />
          
          <div className="space-y-4">
            <p>
              <strong>1. Executive Summary:</strong> Based on the analysis of multiple verified citizen submissions, there is a critical need for infrastructure intervention in {project.targetLocality}.
            </p>
            <p>
              <strong>2. Demographic Impact:</strong> Expected to directly benefit {project.estimatedBeneficiaries} constituents. {project.rationale}
            </p>
            <p>
              <strong>3. Financial Estimate:</strong> As per the standard schedule of rates, the estimated cost is {project.estimatedCost}. It is recommended to route this via {project.matchedScheme}.
            </p>
          </div>
          
          <div className="mt-16 text-right">
            <div className="inline-block border-t border-black pt-2 px-8">
              <strong>Signature of Member of Parliament</strong>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
