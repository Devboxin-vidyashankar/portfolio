import type { ReactNode } from "react";
import { Heading } from "@/components/common/Heading";
import { Placeholder } from "@/components/common/Placeholder";
import { ProjectLinks } from "@/components/common/ProjectLinks";
import { Reveal } from "@/components/animations/Reveal";
import { experience } from "@/data/experience";
import { site } from "@/data/site";

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <Reveal className="grid gap-x-10 gap-y-2 border-t border-line py-6 md:grid-cols-[14rem_1fr]">
    <h4 className="wide text-lg">{title}</h4><div className="text-lg leading-normal text-soft">{children}</div>
  </Reveal>
);

export const Experience = () => (
  <section id="journey" aria-labelledby="exp-h" className="gutter band">
    <div className="frame">
      <Heading id="exp-h">My Professional Journey.</Heading>
      <ol className="soft-pad mt-12 grid gap-20">
        {experience.map((e) => {
          const lists = [["Responsibilities", e.responsibilities], ["Technical leadership", e.leadership], ["Architecture decisions", e.architectureDecisions], ["Production deployment", e.deployment]] as const;
          return (
            <li key={e.id} className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
              <div className="lg:sticky lg:top-28">
                <h3 className="display text-[clamp(1.8rem,3vw,2.7rem)]">{e.designation ?? (site.showPlaceholders ? <Placeholder className="text-xl">designation</Placeholder> : "Full stack development")}</h3>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-soft">
                  {e.company ?? <Placeholder>company name</Placeholder>}
                  {e.period ? <span>{e.period}</span> : <Placeholder>employment period</Placeholder>}
                  {e.location && <span>{e.location}</span>}
                </div>
                <p className="mt-5 max-w-[44ch] text-xl leading-normal">{e.summary}</p>
              </div>
              <div className="border-b border-line">
                {lists.map(([title, list]) => (list.length > 0 || site.showPlaceholders) && (
                  <Row key={title} title={title}>{list.length ? <ul className="grid gap-2">{list.map((x) => <li key={x}>{x}</li>)}</ul> : <Placeholder>leadership responsibilities</Placeholder>}</Row>
                ))}
                <Row title="Project contributions"><ProjectLinks slugs={e.projects} /></Row>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);
