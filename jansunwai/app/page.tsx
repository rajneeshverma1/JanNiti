import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-[1180px] mx-auto px-8 py-20">
      <div className="font-mono text-xs uppercase tracking-[0.15em] text-stamp-red mb-4">
        Constituency Prioritization Engine
      </div>
      <h1 className="font-serif font-semibold text-[38px] sm:text-[52px] leading-[1.05] -tracking-tight max-w-[18ch]">
        File a complaint. See exactly how it gets prioritized.
      </h1>
      <p className="mt-5 text-[16.5px] text-[#3a3a33] max-w-[60ch]">
        Jansunwai scores every complaint on demand, urgency and equity, and
        gives the MP office a ranked, explainable worklist — instead of a
        pile of unread messages.
      </p>

      <div className="mt-10 grid sm:grid-cols-2 gap-5 max-w-[820px]">
        <Link
          href="/submit"
          className="block border-[1.5px] border-smoky-black rounded-sm p-7 hover:bg-bone transition-colors"
        >
          <div className="font-mono text-[11px] uppercase tracking-wider text-olive-drab mb-2">
            Citizen
          </div>
          <div className="font-serif font-semibold text-[22px] mb-2">
            File a complaint →
          </div>
          <p className="text-sm text-[#3a3a33]">
            Report a road, water, health or school issue in your ward and
            get a tracking ID.
          </p>
        </Link>

        <Link
          href="/dashboard"
          className="block border-[1.5px] border-smoky-black rounded-sm p-7 hover:bg-bone transition-colors"
        >
          <div className="font-mono text-[11px] uppercase tracking-wider text-olive-drab mb-2">
            MP Office
          </div>
          <div className="font-serif font-semibold text-[22px] mb-2">
            Open the dashboard →
          </div>
          <p className="text-sm text-[#3a3a33]">
            See the ranked worklist, hotspot map and the reasoning behind
            each score.
          </p>
        </Link>
      </div>
    </main>
  );
}
