import Link from 'next/link';
import { ArrowLeft, Download, FileText, CheckCircle, Calculator, Building, MapPin } from 'lucide-react';

export default function ProjectDetails({ params }: { params: { id: string } }) {
  // Mock fetching project data
  const project = {
    id: params.id,
    title: 'Solar Water Pumping System',
    category: 'Agriculture',
    location: 'Village X (Ward 4)',
    requestCount: 842,
    sroiScore: 96,
    matchedScheme: 'PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)',
    estimatedCost: '₹45 L',
    status: 'High Priority',
    impact: {
      beneficiaries: 1200,
      carbonReduction: '450 Tons/Year',
      yieldIncrease: '25%'
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Navigation */}
      <div>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}>
          <ArrowLeft size={16} />
          <span>Back to Pipeline</span>
        </Link>
      </div>

      {/* Header */}
      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{ fontSize: '36px', fontWeight: 800 }}>{project.title}</h1>
            <span style={{ 
              background: 'rgba(16, 185, 129, 0.1)',
              color: 'var(--accent-success)',
              padding: '6px 14px',
              borderRadius: '100px',
              fontSize: '13px',
              fontWeight: 600
            }}>
              {project.status}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)', fontSize: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={18} /> {project.location}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Building size={18} /> {project.category}</span>
          </div>
        </div>
        
        <button className="btn-primary bg-gradient" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '15px' }}>
          <Download size={18} />
          <span>Export Auto-DPR</span>
        </button>
      </section>

      {/* SROI & Scheme Matcher Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* SROI Engine */}
        <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-secondary)' }}>
            <Calculator size={24} />
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>SROI Engine Analysis</h2>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="text-gradient" style={{ fontSize: '56px', fontWeight: 800 }}>{project.sroiScore}</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>/ 100</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            This project has a high Social Return on Investment. It addresses 842 direct requests and impacts {project.impact.beneficiaries} farmers.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-strong)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated Cost</span>
              <span style={{ fontWeight: 600 }}>{project.estimatedCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-strong)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Direct Beneficiaries</span>
              <span style={{ fontWeight: 600 }}>{project.impact.beneficiaries}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Agri-Yield Increase</span>
              <span style={{ fontWeight: 600, color: 'var(--accent-success)' }}>+{project.impact.yieldIncrease}</span>
            </div>
          </div>
        </div>

        {/* Scheme Matcher */}
        <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px', background: 'linear-gradient(145deg, var(--bg-secondary) 0%, rgba(99, 102, 241, 0.05) 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-primary)' }}>
            <CheckCircle size={24} />
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Automated Scheme Match</h2>
          </div>
          
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Matched Government Scheme</span>
            <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '8px', color: 'var(--accent-primary)' }}>{project.matchedScheme}</div>
          </div>

          <div style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-strong)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>AI Financial Advisor</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Do not use your limited MPLADS funds for this project. This request perfectly aligns with the parameters of PM-KUSUM. 
              Routing this through the scheme will save you ₹45 Lakhs from your discretionary budget.
            </p>
          </div>
        </div>

      </div>

      {/* Auto-DPR Preview */}
      <section className="glass-panel" style={{ padding: '32px', marginTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <FileText size={24} color="var(--text-secondary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Auto-DPR (Draft Project Report) Preview</h2>
        </div>
        
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '48px', 
          borderRadius: '8px', 
          border: '1px solid var(--border-strong)',
          fontFamily: 'serif',
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.2)'
        }}>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', textAlign: 'center' }}>Detailed Project Report: {project.title}</h3>
          <p><strong>To:</strong> The District Magistrate / Collector</p>
          <p><strong>Subject:</strong> Proposal for implementation under {project.matchedScheme}</p>
          <hr style={{ borderColor: 'var(--border-strong)' }}/>
          <p><strong>1. Executive Summary:</strong> Based on the analysis of 842 verified citizen submissions, there is a critical need for solar-powered irrigation in Village X...</p>
          <p><strong>2. Demographic Impact:</strong> Expected to directly benefit 1,200 farmers, reducing diesel dependency by 450 tons annually...</p>
          <p><strong>3. Financial Estimate:</strong> As per the standard schedule of rates, the estimated cost is ₹45 Lakhs...</p>
        </div>
      </section>

    </div>
  );
}
