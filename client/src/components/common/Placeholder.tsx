import { site } from "@/data/site";
import { cn } from "@/utils/cn";

/** Marks missing information honestly. Hidden everywhere when site.showPlaceholders is false. */
export function Placeholder({ children, className }: { children: string; className?: string }) {
  if (!site.showPlaceholders) return null;
  return <span className={cn("inline-block rounded-md border border-dashed border-dim px-2.5 py-0.5 text-[0.95rem] font-normal tracking-normal text-dim", className)}>To add: {children}</span>;
}
