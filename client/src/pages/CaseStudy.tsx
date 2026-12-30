import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GithubIcon } from "@/components/common/BrandIcons";
import { Placeholder } from "@/components/common/Placeholder";
import { SectionLink } from "@/components/common/SectionLink";
import { Tag } from "@/components/common/Tag";
import { Stage } from "@/components/3d/Stage";
import { projectParts } from "@/data/projectParts";
import { projectBySlug, projects } from "@/data/projects";
import { site } from "@/data/site";
import { useMedia } from "@/hooks/useMedia";
import { cn } from "@/utils/cn";
import { NotFound } from "./NotFound";

const h2 = "display text-[clamp(1.9rem,3.4vw,3.1rem)]";

export function CaseStudy() {
  const { slug = "" } = useParams();
  const p = projectBySlug(slug);
  /** Highlighted parts of the model. A layer lights all of its parts, a callout just one. */
  const [active, setActive] = useState<string[]>([]);
  const narrow = useMedia("(max-width: 1023px)");
  useEffect(() => { if (p) document.title = `${p.title} | ${site.name}`; setActive([]); }, [p]);
  if (!p) return <NotFound />;
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const parts = projectParts[p.slug];
  const toggle = (ids: string[]) => setActive(ids.join() === active.join() ? [] : ids);
  const lit = new Set(parts.filter(([id]) => active.includes(id)).map(([, , l]) => l));

  return (
    <article key={p.slug} className="pt-24">
      <div className="gutter"><div className="frame">
        <SectionLink to="work" className="inline-flex min-h-11 items-center gap-2 text-soft hover:text-ink"><ArrowLeft className="size-5" />All work</SectionLink>
        <div className="soft-pad rise mt-4 grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.15fr_1fr]">
          <div><p className="text-lg text-dim">{p.category}</p><h1 className="display mt-2 text-[clamp(2.8rem,8vw,7rem)]">{p.title}</h1></div>
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.4vw,1.3rem)] leading-normal text-soft lg:pb-3">{p.overview}</p>
        </div>
      </div></div>

      <Stage key={p.slug} drag scene={`project:${p.slug}`} props={{ active: active.join(), narrow: narrow && active.length > 0 }} onPick={(id) => toggle([id])} className="mt-4 h-[21rem] sm:h-[28rem] lg:h-[min(80svh,48rem)]">
        {parts.filter(([id]) => !narrow || active.includes(id)).map(([id, name]) => <Tag key={id} node={id} on={active.includes(id)} onClick={() => toggle([id])}>{name}</Tag>)}
      </Stage>

      <div className="gutter"><div className="frame">
        <section aria-labelledby="arch" className="soft-pad">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
            <h2 id="arch" className={h2}>Architecture</h2>
            <p className="max-w-[52ch] text-soft">Choose a layer to find it in the model. The model illustrates how the product works; it is not a screenshot.</p>
          </div>
          <ol className="mt-7 grid gap-x-6 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {p.architecture.map((l, i) => {
              const ids = parts.filter(([, , k]) => k === i).map(([id]) => id), on = lit.has(i);
              return (
                <li key={l.name}>
                  <button type="button" aria-pressed={on} onClick={() => toggle(ids)} className={cn("block h-full w-full border-t-2 pb-5 pt-4 text-left transition-colors duration-300", on ? "border-electric" : "border-line hover:border-ink")}>
                    <span className={cn("wide text-lg", on && "text-accent")}><span className="mr-2 tabular-nums text-dim">{i + 1}</span>{l.name}</span>
                    <span className="mt-2 block text-soft">{l.nodes.map((n) => <span key={n} className="block py-0.5">{n}</span>)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="soft-pad mt-[clamp(3rem,6vw,6rem)] grid items-start gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
          <section aria-labelledby="part">
            <h2 id="part" className={h2}>My contribution</h2>
            <p className="mt-5 text-xl font-medium">{p.role}</p>
            <h3 className="mt-7 text-dim">Technology</h3>
            <p className="mt-1.5 text-lg leading-relaxed">{p.stack.join(", ")}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {p.liveUrl && <Button asChild><a href={p.liveUrl} target="_blank" rel="noreferrer">Live demo<ArrowUpRight /></a></Button>}
              {p.githubUrl && <Button asChild variant="outline"><a href={p.githubUrl} target="_blank" rel="noreferrer"><GithubIcon />Source code</a></Button>}
              {!p.liveUrl && !p.githubUrl && <Placeholder>live demo or repository link, if public</Placeholder>}
            </div>
          </section>
          <section aria-labelledby="feat">
            <h2 id="feat" className={h2}>Key features</h2>
            <ul className={cn("mt-5", p.features.length > 3 && "sm:columns-2 sm:gap-x-10")}>{p.features.map((f) => <li key={f} className="break-inside-avoid border-t border-line py-3.5 text-lg">{f}</li>)}</ul>
          </section>
        </div>

        {p.thumbnail && <img src={p.thumbnail} alt={`${p.title} interface`} loading="lazy" className="mt-14 w-full rounded-2xl shadow-[var(--panel-shadow)]" />}

        {(p.challenges.length > 0 || site.showPlaceholders) && (
          <section aria-labelledby="chal" className="soft-pad mt-[clamp(3rem,6vw,6rem)]">
            <h2 id="chal" className={h2}>Implementation details</h2>
            {p.challenges.length ? p.challenges.map((c) => (
              <div key={c.problem} className="mt-7 grid gap-x-16 gap-y-3 border-t border-line pt-7 lg:grid-cols-[1fr_1.25fr]">
                <p className="wide text-xl leading-snug">{c.problem}</p>
                <p className="max-w-[62ch] text-lg text-soft">{c.solution}</p>
              </div>
            )) : <div className="mt-6"><Placeholder>technical challenges and how they were solved</Placeholder></div>}
          </section>
        )}

        <Link to={`/work/${next.slug}`} className="soft-pad group mt-[clamp(3rem,6vw,6rem)] flex items-center justify-between gap-6 border-t border-line py-12">
          <span><span className="block text-dim">Next project</span><span className="display mt-2 block text-[clamp(2.2rem,6vw,5rem)]">{next.title}</span></span>
          <ArrowRight aria-hidden className="size-10 shrink-0 transition-transform duration-300 ease-machine group-hover:translate-x-2" />
        </Link>
      </div></div>
    </article>
  );
}
