import { cn } from "@/utils/cn";

/** A row of mutually exclusive choices. */
export function Segmented<T extends string>({ label, items, value, onChange, className }: { label: string; items: { id: T; label: string }[]; value: T; onChange: (id: T) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {items.map((i) => (
        <button key={i.id} type="button" aria-pressed={value === i.id} onClick={() => onChange(i.id)}
          className={cn("min-h-11 rounded-lg border px-4 font-medium transition-colors duration-300", value === i.id ? "border-ink bg-ink text-bg" : "border-line text-soft hover:border-ink hover:text-ink")}>{i.label}</button>
      ))}
    </div>
  );
}
