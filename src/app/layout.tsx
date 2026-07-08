import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />
      </head>
      <body className="min-h-screen bg-zinc-50 text-zinc-900 font-sans antialiased">
        
        {/* Minimalist Public Sector Navigation */}
        <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <div className="container mx-auto flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-black text-white font-bold">
                JN
              </div>
              <span className="font-semibold tracking-tight text-lg">JanNiti <span className="font-normal text-zinc-500">Copilot</span></span>
            </div>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <a href="/" className="text-zinc-600 hover:text-black transition-colors">Admin Dashboard</a>
              <a href="/projects" className="text-zinc-600 hover:text-black transition-colors">Project Priorities</a>
              <a href="/submit" className="px-4 py-2 bg-black text-white rounded-md hover:bg-zinc-800 transition-colors">Citizen Portal</a>
            </nav>
          </div>
        </header>
        
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
