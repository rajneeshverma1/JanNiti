"use client";

import { Scale, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CompareProjects() {
  // Mock data for the "Why-this-not-that" comparison
  const projectA = {
    title: "Solar Water Pumping System",
    category: "Water",
    sroiScore: 94,
    cost: "₹45 Lakhs",
    beneficiaries: 2500,
    scheme: "Jal Jeevan Mission",
    justification: "Addresses a critical, recurring shortage reported by 85+ residents. Immediate impact on health and agriculture."
  };

  const projectB = {
    title: "New Community Hall",
    category: "Infrastructure",
    sroiScore: 62,
    cost: "₹50 Lakhs",
    beneficiaries: 800,
    scheme: "MPLADS",
    justification: "While highly requested by a specific local committee (suspected campaign amplification), it lacks critical survival necessity compared to water infrastructure."
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      <div>
        <Link href="/projects" className="text-sm font-medium text-zinc-500 hover:text-black flex items-center gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Priorities
        </Link>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Scale className="w-8 h-8 text-black" />
          Project Trade-off Analysis
        </h1>
        <p className="text-zinc-500 mt-2">Explainable AI: Why Project A was ranked higher than Project B.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Project A */}
        <div className="border-2 border-green-500 rounded-xl overflow-hidden shadow-sm relative">
          <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            RECOMMENDED
          </div>
          <div className="p-6 bg-white space-y-6">
            <div>
              <div className="text-xs font-bold text-green-600 mb-1">CANDIDATE A</div>
              <h2 className="text-2xl font-bold">{projectA.title}</h2>
              <div className="text-sm text-zinc-500">{projectA.category}</div>
            </div>

            <div className="flex justify-between items-end py-4 border-y">
              <div>
                <div className="text-xs text-zinc-500 font-semibold mb-1">SROI SCORE</div>
                <div className="text-4xl font-black text-black">{projectA.sroiScore}</div>
              </div>
              <div className="text-right space-y-1 text-sm font-medium">
                <div>Cost: {projectA.cost}</div>
                <div>Impact: {projectA.beneficiaries} pax</div>
                <div className="text-blue-600">{projectA.scheme}</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" /> AI Rationale
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed bg-green-50 p-3 rounded-lg border border-green-100">
                {projectA.justification}
              </p>
            </div>
          </div>
        </div>

        {/* Project B */}
        <div className="border border-zinc-200 rounded-xl overflow-hidden shadow-sm opacity-90">
          <div className="p-6 bg-white space-y-6">
            <div>
              <div className="text-xs font-bold text-zinc-500 mb-1">CANDIDATE B</div>
              <h2 className="text-2xl font-bold">{projectB.title}</h2>
              <div className="text-sm text-zinc-500">{projectB.category}</div>
            </div>

            <div className="flex justify-between items-end py-4 border-y">
              <div>
                <div className="text-xs text-zinc-500 font-semibold mb-1">SROI SCORE</div>
                <div className="text-4xl font-black text-zinc-400">{projectB.sroiScore}</div>
              </div>
              <div className="text-right space-y-1 text-sm font-medium">
                <div>Cost: {projectB.cost}</div>
                <div>Impact: {projectB.beneficiaries} pax</div>
                <div className="text-orange-600">{projectB.scheme} (Limits Funds)</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" /> Trade-off Reason
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                {projectB.justification}
              </p>
            </div>
          </div>
        </div>

      </div>

      <div className="p-6 bg-black text-white rounded-xl shadow-lg text-center space-y-3">
        <h3 className="font-bold text-lg">Executive Summary</h3>
        <p className="text-zinc-300 text-sm max-w-2xl mx-auto">
          Funding Candidate A via the Jal Jeevan Mission preserves the MP's discretionary MPLADS funds, achieves a 4x higher beneficiary impact, and addresses a verified critical shortage. Candidate B is deferred to the next fiscal quarter.
        </p>
      </div>

    </div>
  );
}
