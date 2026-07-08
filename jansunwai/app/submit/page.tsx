import ComplaintForm from "@/components/ComplaintForm";

export default function SubmitPage() {
  return (
    <main className="max-w-[1180px] mx-auto px-8 py-14">
      <div className="font-mono text-xs uppercase tracking-[0.15em] text-stamp-red mb-3">
        Citizen submission
      </div>
      <h1 className="font-serif font-semibold text-[32px] sm:text-[40px] mb-2">
        File a complaint
      </h1>
      <p className="text-[15.5px] text-[#3a3a33] mb-10 max-w-[60ch]">
        Your report is scored on urgency and demand the moment you submit it —
        you&apos;ll see your priority index and a tracking ID right away.
      </p>
      <ComplaintForm />
    </main>
  );
}
