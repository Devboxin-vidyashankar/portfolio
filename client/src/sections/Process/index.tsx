import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Heading } from "@/components/common/Heading";
import { Stage } from "@/components/3d/Stage";
import { processSteps } from "@/data/process";
import { cn } from "@/utils/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The machine gains a part with every step. Wide screens step as the page scrolls, phones as the row of steps is swiped. */
export function Process() {
  const [i, setI] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => gsap.utils.toArray<HTMLElement>("li", list.current).forEach((li, k) => ScrollTrigger.create({ trigger: li, start: "top 58%", end: "bottom 58%", onToggle: (s) => { if (s.isActive) setI(k); } })));
  }, { scope: list });
  const swipe = () => { const l = list.current!; if (l.scrollWidth > l.clientWidth + 1) setI(Math.round((l.scrollLeft / (l.scrollWidth - l.clientWidth)) * (processSteps.length - 1))); };
  const show = (k: number) => list.current?.children[k]?.scrollIntoView({ inline: "center", block: window.innerWidth < 1024 ? "nearest" : "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section id="process" aria-labelledby="proc-h" className="gutter band">
      <div className="frame">
        <Heading id="proc-h" split lead="One line from the first conversation to a system that keeps running. Each step adds the part it is responsible for.">How I Build Software.</Heading>
        <div className="mt-6 grid gap-x-14 lg:grid-cols-[1.45fr_1fr]">
          <div className="max-lg:-mx-5 lg:sticky lg:top-20 lg:h-[calc(100svh-6rem)] lg:max-h-[52rem]">
            <Stage scene="process" props={{ active: i }} className="h-[19rem] lg:h-[calc(100%-3rem)]" />
            <div className="hidden items-center gap-4 lg:flex">
              <div className="flex flex-1 gap-1" aria-hidden>{processSteps.map((p, k) => <span key={p.title} className={cn("h-0.5 flex-1 transition-colors duration-500", k <= i ? "bg-electric" : "bg-line")} />)}</div>
              <p className="tabular-nums text-dim">Step {i + 1} of {processSteps.length}</p>
            </div>
          </div>
          <ol ref={list} onScroll={swipe} data-lenis-prevent-horizontal className="soft-pad relative max-lg:-mx-5 max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:gap-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:[scrollbar-width:none] lg:py-[14vh]">
            {processSteps.map((p, k) => (
              <li key={p.title} aria-current={k === i ? "step" : undefined} className={cn("border-t py-6 transition-[border-color] duration-500 max-lg:w-[82%] max-lg:shrink-0 max-lg:snap-center sm:max-lg:w-[46%] lg:py-8", k === i ? "border-electric" : "border-line")}>
                <button type="button" onClick={() => show(k)} className="flex w-full items-baseline gap-4 text-left">
                  <span className={cn("w-7 shrink-0 text-lg tabular-nums transition-colors", k === i ? "text-accent" : "text-dim")}>{k + 1}</span>
                  <span className={cn("wide text-[clamp(1.35rem,2vw,1.8rem)] leading-tight transition-colors", k === i && "text-accent")}>{p.title}</span>
                </button>
                <p className="mt-2.5 pl-11 text-lg text-soft">{p.body}</p>
                <p className="mt-1.5 pl-11 text-dim">Result: {p.output}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
