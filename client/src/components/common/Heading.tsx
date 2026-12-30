import type { ReactNode } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/utils/cn";

/** Section title. `split` puts the introduction beside the title on wide screens. */
export function Heading({ id, children, lead, split, className }: { id: string; children: ReactNode; lead?: ReactNode; split?: boolean; className?: string }) {
  return (
    <Reveal className={cn("soft-pad", split && "lg:grid lg:grid-cols-[1.55fr_1fr] lg:items-end lg:gap-x-16", className)}>
      <h2 id={id} className="display max-w-[17ch] text-[clamp(2.6rem,6vw,6rem)]">{children}</h2>
      {lead && <p className={cn("max-w-[48ch] text-[1.125rem] text-soft max-lg:mt-5", !split && "mt-6")}>{lead}</p>}
    </Reveal>
  );
}
