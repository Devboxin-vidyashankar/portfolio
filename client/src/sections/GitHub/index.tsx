import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GithubIcon } from "@/components/common/BrandIcons";
import { Heading } from "@/components/common/Heading";
import { Placeholder } from "@/components/common/Placeholder";
import { repoNotes, staticRepos } from "@/data/github";
import { site } from "@/data/site";
import { fetchGithub } from "@/services/api";
import type { GithubPayload } from "@/types";

const fmt = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" });

export function GitHub() {
  const [data, setData] = useState<GithubPayload | null>(null);
  useEffect(() => {
    const c = new AbortController();
    fetchGithub(c.signal).then((d) => { if (d && !c.signal.aborted) setData(d); });
    return () => c.abort();
  }, []);
  if (!site.social.github) return null;
  const repos = data?.repos.length ? data.repos : staticRepos;
  const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))];
  const c = data?.contributions;
  return (
    <section id="github" aria-labelledby="gh-h" className="gutter band">
      <div className="frame">
        <Heading id="gh-h" split lead={`Most of my work lives in private client repositories. These are the public ones${languages.length > 0 ? `, written in ${languages.join(", ")}` : ""}.`}>Code in the Open.</Heading>
        {c && (
          <figure className="soft-pad mt-10">
            <div aria-hidden className="grid grid-flow-col grid-rows-7 gap-[3px]">
              {c.weeks.flat().map((n, i) => <span key={i} className="aspect-square rounded-[2px] bg-electric" style={{ opacity: n ? Math.min(1, 0.3 + n * 0.12) : 0.08 }} />)}
            </div>
            <figcaption className="mt-3 text-soft">{c.total.toLocaleString("en-IN")} contributions in the last year</figcaption>
          </figure>
        )}
        <div className="soft-pad mt-10">
          <ul>
            {repos.map((r) => (
              <li key={r.name} className="border-t border-line last:border-b">
                <a href={r.url} target="_blank" rel="noreferrer" className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-6">
                  <span className="display text-[clamp(1.6rem,3vw,2.6rem)] transition-colors group-hover:text-accent">{r.name}</span>
                  <ArrowUpRight aria-hidden className="row-span-2 size-5 text-dim transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-soft">
                    {r.description ?? repoNotes[r.name] ?? <Placeholder>repository description</Placeholder>}
                    {r.language && <span className="text-dim">{r.language}</span>}
                    {r.updatedAt && <span className="text-dim">Updated {fmt.format(new Date(r.updatedAt))}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <Button asChild className="mt-6"><a href={site.social.github} target="_blank" rel="noreferrer"><GithubIcon />View GitHub profile</a></Button>
        </div>
      </div>
    </section>
  );
}
