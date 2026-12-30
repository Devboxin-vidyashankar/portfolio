import { useState } from "react";
import { Heading } from "@/components/common/Heading";
import { Tag } from "@/components/common/Tag";
import { Reveal } from "@/components/animations/Reveal";
import { Stage } from "@/components/3d/Stage";
import { about } from "@/data/about";
import { cn } from "@/utils/cn";

export function About() {
  const [active, setActive] = useState(-1);
  return (
    <section id="about" aria-labelledby="about-h" className="gutter band">
      <div className="frame">
        <Heading id="about-h" split lead={about.statement}>{about.headline[0]}<br />{about.headline[1]}</Heading>
        <div className="mt-6 grid items-center gap-x-10 lg:grid-cols-[1.35fr_1fr]">
          <Stage drag scene="about" props={{ active }} onPick={(id) => setActive(active === Number(id) ? -1 : Number(id))} className="h-[27rem] max-lg:-mx-5 lg:h-[46rem]">
            {about.pillars.map((p, i) => <Tag key={p.title} node={`l${i}`} on={active === i} onClick={() => setActive(active === i ? -1 : i)}>{p.items[0]}</Tag>)}
          </Stage>
          <ul className="soft-pad border-b border-line">
            {about.pillars.map((p, i) => (
              <li key={p.title} onPointerEnter={(e) => { if (e.pointerType !== "touch") setActive(i); }} onPointerLeave={(e) => { if (e.pointerType !== "touch") setActive(-1); }} className={cn("border-t py-6 transition-[border-color,padding] duration-500 ease-machine", active === i ? "border-electric lg:pl-4" : "border-line")}>
                <h3 className={cn("wide text-[1.4rem] transition-colors", active === i && "text-accent")}>{p.title}</h3>
                <p className="mt-1.5 text-lg text-soft">{p.body}</p>
                <p className="mt-2 text-[0.95rem] text-dim">{p.items.join(", ")}</p>
              </li>
            ))}
          </ul>
        </div>
        <Reveal>
          <dl className="soft-pad mt-16 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-6">
            {about.principles.map((p, i) => (
              <div key={p.title} className={cn("border-t border-ink pt-4", i < 2 ? "lg:col-span-3" : "lg:col-span-2", i === 4 && "sm:max-lg:col-span-2")}>
                <dt className="wide text-lg">{p.title}</dt><dd className={cn("m-0 mt-2 max-w-[52ch] text-soft", i < 2 && "text-xl leading-normal")}>{p.body}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
