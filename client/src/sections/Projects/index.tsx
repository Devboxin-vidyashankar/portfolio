import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/common/Heading";
import { Segmented } from "@/components/common/Segmented";
import { Reveal } from "@/components/animations/Reveal";
import { Stage } from "@/components/3d/Stage";
import { projectGroups, projects } from "@/data/projects";
import { useMedia } from "@/hooks/useMedia";
import type { Project } from "@/types";
import { cn } from "@/utils/cn";

/** Projects given a full-width spread each. The rest share rows. */
const FEATURED = 4;
const Title = ({ p, className }: { p: Project; className: string }) => (
  <h3 className={cn("display", className)}>
    <Link to={`/work/${p.slug}`} className="after:absolute after:inset-0">{p.title}<ArrowUpRight aria-hidden className="ml-2 inline size-[0.62em] align-baseline text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
  </h3>
);

function Spread({ p, flip }: { p: Project; flip: boolean }) {
  const wide = useMedia("(min-width: 1024px)");
  return (
    <article className="group relative">
      <Stage scene={`project:${p.slug}`} props={wide ? { side: flip ? "left" : "right" } : {}} className="h-[19rem] sm:h-[26rem] lg:h-[min(76svh,43rem)]" />
      <div className="gutter lg:absolute lg:inset-0"><div className="frame flex h-full items-center">
        <Reveal className={cn("soft-pad lg:w-[25rem] xl:w-[27rem]", flip && "lg:ml-auto")}>
          <p className="text-dim">{p.category}</p>
          <Title p={p} className="mt-2 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          <p className="mt-4 text-lg text-soft">{p.summary}</p>
          <ul className="mt-6 hidden sm:block">{p.features.slice(0, 4).map((f) => <li key={f} className="border-t border-line py-2.5">{f}</li>)}</ul>
          <p className="mt-4 border-t border-line pt-4 text-[0.95rem] text-dim">{p.stack.join(", ")}</p>
        </Reveal>
      </div></div>
    </article>
  );
}

const Tile = ({ p, large }: { p: Project; large: boolean }) => (
  <article className="group relative flex h-full flex-col">
    <div className={cn("h-[16rem] sm:h-[20rem] [&>*]:h-full", large ? "lg:h-[24rem]" : "lg:h-[17rem]")}><Stage scene={`project:${p.slug}`} /></div>
    <div className="soft-pad mt-2 grid flex-1 content-start gap-x-8 gap-y-2 border-t border-line pt-5 transition-colors duration-300 group-hover:border-electric">
      <p className="text-[0.95rem] text-dim">{p.category}</p>
      <Title p={p} className={large ? "text-[clamp(1.9rem,3vw,2.8rem)]" : "text-[clamp(1.6rem,2.2vw,2rem)]"} />
      <p className="max-w-[56ch] text-soft">{p.summary}</p>
      <p className="text-[0.95rem] text-dim">{p.stack.slice(0, large ? 9 : 6).join(", ")}</p>
    </div>
  </article>
);

/** Rows of two, ending in a row of three when the count is odd. Every row fills the six columns. */
const spans = (n: number) => Array.from({ length: n }, (_, i) => (n === 1 ? 6 : n % 2 && i >= n - 3 ? 2 : 3));

export function Projects() {
  const [group, setGroup] = useState<(typeof projectGroups)[number]["id"]>("all");
  const list = projects.filter((p) => group === "all" || p.groups.includes(group));
  const lead = list.slice(0, group === "all" ? FEATURED : 1), rest = list.slice(lead.length), cols = spans(rest.length);
  // Phones start with the featured work. The rest is in the page either way, for search and for wider screens.
  const [all, setAll] = useState(false);
  const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());
  return (
    <section id="work" aria-labelledby="work-h" className="band">
      <div className="gutter"><div className="frame">
        <Heading id="work-h" split lead="Each model is built from what the project does. Open one for its architecture, my part in it and the problems behind it.">Selected Works. Real Engineering.</Heading>
        <Segmented className="mt-9" label="Filter projects" value={group} items={projectGroups} onChange={(g) => { setGroup(g); refresh(); }} />
      </div></div>
      <div className="mt-4 grid gap-y-14 lg:gap-y-0">{lead.map((p, i) => <Spread key={p.slug} p={p} flip={i % 2 === 1} />)}</div>
      <div className="gutter"><div className="frame">
        <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-6 lg:gap-x-12 lg:gap-y-16">
          {rest.map((p, i) => <li key={p.slug} className={cn(!all && i > 1 && "max-md:hidden", cols[i] === 6 ? "md:col-span-2 lg:col-span-6" : cols[i] === 3 ? "lg:col-span-3" : "lg:col-span-2")}><Tile p={p} large={cols[i] > 2} /></li>)}
        </ul>
        {!all && rest.length > 2 && <Button variant="outline" className="mt-10 w-full md:hidden" onClick={() => { setAll(true); refresh(); }}>Show all {list.length} projects</Button>}
      </div></div>
    </section>
  );
}
