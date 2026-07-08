export default function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "urgent" | "success" | "muted";
}) {
  const toneClass = {
    default: "border-olive-drab text-olive-drab",
    urgent: "border-stamp-red text-stamp-red",
    success: "border-[#3d5c3a] text-[#3d5c3a]",
    muted: "border-smoky-black/30 text-smoky-black/60",
  }[tone];

  return (
    <span
      className={`inline-block font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 border rounded-sm ${toneClass}`}
    >
      {children}
    </span>
  );
}
