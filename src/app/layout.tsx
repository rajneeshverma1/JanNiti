import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { MapPin } from "lucide-react";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "JanNiti | AI Constituency Copilot",
  description: "Decision-support system for constituency development planning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable}`}>
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />
      </head>
      <body className="min-h-screen text-zinc-900 font-sans antialiased flex flex-col justify-between selection:bg-indigo-100 selection:text-indigo-900">
        
        {/* Animated Network Backdrop */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-20">
          {/* Subtle Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
          
          {/* Floating animated ambient blur blobs */}
          <div className="absolute top-[10%] left-[5%] w-72 h-72 rounded-full bg-amber-100/35 blur-[80px] animate-float-slow"></div>
          <div className="absolute top-[40%] right-[5%] w-96 h-96 rounded-full bg-orange-100/30 blur-[100px] animate-float-reverse"></div>
          <div className="absolute bottom-[10%] left-[30%] w-80 h-80 rounded-full bg-yellow-100/25 blur-[90px] animate-float-medium"></div>

          {/* Dynamic Constituency Node Connection Constellation */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.035] text-zinc-900">
            <line x1="10%" y1="20%" x2="30%" y2="40%" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="animate-pulse" />
            <line x1="30%" y1="40%" x2="50%" y2="25%" stroke="currentColor" strokeWidth="1.5" />
            <line x1="50%" y1="25%" x2="80%" y2="50%" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="80%" y1="50%" x2="90%" y2="15%" stroke="currentColor" strokeWidth="1.5" />
            
            <circle cx="10%" cy="20%" r="3" fill="currentColor" />
            <circle cx="30%" cy="40%" r="5" fill="currentColor" className="animate-ping" style={{ transformOrigin: '30% 40%' }} />
            <circle cx="30%" cy="40%" r="3.5" fill="currentColor" />
            <circle cx="50%" cy="25%" r="4" fill="currentColor" />
            <circle cx="80%" cy="50%" r="5" fill="currentColor" />
            <circle cx="90%" cy="15%" r="3" fill="currentColor" />
          </svg>
        </div>
        
        {/* Modern high-contrast header */}
        <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/90 backdrop-blur-md">
          <div className="container mx-auto flex h-16 items-center justify-between px-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-white font-black text-sm tracking-tighter group-hover:scale-105 transition-all shadow">
                JN
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold tracking-tight text-zinc-900 text-sm">JanNiti</span>
                <span className="text-[10px] font-bold text-indigo-650 tracking-wider uppercase">AI Copilot</span>
              </div>
            </Link>
            
            <nav className="flex items-center gap-6 text-xs font-bold uppercase tracking-wider">
              <Link 
                href="/" 
                className="text-zinc-500 hover:text-zinc-950 transition-colors py-1.5"
              >
                Dashboard
              </Link>
              <Link 
                href="/projects" 
                className="text-zinc-500 hover:text-zinc-950 transition-colors py-1.5"
              >
                Project Pipeline
              </Link>
              <Link 
                href="/submit" 
                className="inline-flex items-center justify-center px-4 py-2 bg-zinc-950 text-white hover:bg-zinc-800 rounded-xl transition-all shadow"
              >
                Citizen Portal
              </Link>
            </nav>
          </div>
        </header>
        
        <main className="container mx-auto px-6 py-10 flex-1">
          {children}
        </main>

        <footer className="border-t border-zinc-200 bg-white py-8 text-center text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
          © {new Date().getFullYear()} JanNiti Copilot • Secure Parliament Decision Support System
        </footer>
      </body>
    </html>
  );
}
