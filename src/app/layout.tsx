import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jan-Sankalp | AI Constituency Planner",
  description: "AI-powered platform for constituent request analysis, scheme matching, and SROI prioritization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <nav className="glass-panel" style={{ 
          margin: '16px', 
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: '16px',
          zIndex: 100
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px', height: '32px', 
              borderRadius: '8px', 
              background: 'var(--accent-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', fontSize: '18px'
            }}>J</div>
            <span style={{ fontSize: '18px', fontWeight: 700 }}>Jan-Sankalp</span>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="/" className="btn-outline" style={{ padding: '8px 16px', border: 'none' }}>Dashboard</a>
            <a href="/submit" className="btn-primary" style={{ padding: '8px 16px' }}>Citizen Portal</a>
          </div>
        </nav>
        
        <main className="container" style={{ paddingTop: '24px', paddingBottom: '64px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
