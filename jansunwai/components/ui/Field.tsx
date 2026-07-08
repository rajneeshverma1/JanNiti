export default function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block mb-5">
      <span className="block font-mono text-[11px] uppercase tracking-wider text-olive-drab mb-1.5">
        {label}
        {required && <span className="text-stamp-red ml-1">*</span>}
      </span>
      {children}
      {hint && <span className="block mt-1 text-xs text-[#6a6a5f]">{hint}</span>}
    </label>
  );
}
