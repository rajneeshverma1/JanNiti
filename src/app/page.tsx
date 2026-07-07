"use client";

import Link from 'next/link';
import { Target, Users, Zap, TrendingUp, FileText, ArrowRight } from 'lucide-react';

const mockProjects = [
  {
    id: 'PRJ-1001',
    title: 'Solar Water Pumping System',
    category: 'Agriculture',
    location: 'Village X (Ward 4)',
    requestCount: 842,
    sroiScore: 96,
    matchedScheme: 'PM-KUSUM',
    estimatedCost: '₹45 L',
    status: 'High Priority'
  },
  {
    id: 'PRJ-1002',
    title: 'Primary Health Center Bridge',
    category: 'Infrastructure',
    location: 'Sector 5 River',
    requestCount: 150,
    sroiScore: 92,
    matchedScheme: 'PMGSY',
    estimatedCost: '₹2.1 Cr',
    status: 'High Priority'
  },
  {
    id: 'PRJ-1003',
    title: 'Vocational Training Hub',
    category: 'Education',
    location: 'Market Square, Ward 12',
    requestCount: 450,
    sroiScore: 78,
    matchedScheme: 'Skill India',
    estimatedCost: '₹1.5 Cr',
    status: 'Pending'
  }
];

export default function Dashboard() {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header Section */}
      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '36px', fontWeight: 800, marginBottom: '8px' }}>Constituency Overview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>AI-driven analysis of citizen demands and scheme matching.</p>
        </div>
        <Link href="/submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>Ingest New Data</span>
          <Zap size={16} />
        </Link>
      </section>

      {/* Stats Row */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        {[
          { label: 'Total Requests', value: '14,204', icon: Users, color: 'var(--accent-primary)' },
          { label: 'Identified Projects', value: '86', icon: Target, color: 'var(--accent-secondary)' },
          { label: 'Funds Optimized (Schemes)', value: '₹12.4 Cr', icon: TrendingUp, color: 'var(--accent-success)' }
        ].map((stat, i) => (
          <div key={i} className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: `${stat.color}20`, color: stat.color, padding: '12px', borderRadius: '12px' }}>
              <stat.icon size={24} />
            </div>
            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>{stat.label}</div>
              <div style={{ fontSize: '28px', fontWeight: 700, marginTop: '4px' }}>{stat.value}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Project Pipeline */}
      <section className="glass-panel" style={{ padding: '32px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>Prioritized Action Pipeline</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mockProjects.map((project, i) => (
            <div key={project.id} className="animate-fade-in" style={{ 
              animationDelay: `${i * 0.1}s`,
              background: 'var(--bg-secondary)', 
              border: '1px solid var(--border-strong)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{project.title}</h3>
                  <span style={{ 
                    background: project.status === 'High Priority' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: project.status === 'High Priority' ? 'var(--accent-success)' : 'var(--accent-warning)',
                    padding: '4px 12px',
                    borderRadius: '100px',
                    fontSize: '12px',
                    fontWeight: 600
                  }}>
                    {project.status}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                  <span>📍 {project.location}</span>
                  <span>👥 {project.requestCount} Requests</span>
                  <span>💰 Est. {project.estimatedCost}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Matched Scheme:</span>
                  <span style={{ background: 'var(--bg-tertiary)', padding: '4px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {project.matchedScheme}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '16px', minWidth: '160px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Predictive SROI</span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span className="text-gradient" style={{ fontSize: '32px', fontWeight: 800 }}>{project.sroiScore}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '16px' }}>/100</span>
                  </div>
                </div>
                
                <Link href={`/project/${project.id}`} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
                  <FileText size={16} />
                  <span>View Details</span>
                  <ArrowRight size={16} />
                </Link>
              </div>

            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
