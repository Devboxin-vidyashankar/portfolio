import type { CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumeButton } from "@/components/common/ResumeButton";
import { SectionLink } from "@/components/common/SectionLink";
import { Stage } from "@/components/3d/Stage";
import { site } from "@/data/site";
import { useMedia } from "@/hooks/useMedia";

/** The stage fills the whole section, and the camera is shifted so the unit stands to the right of the text. */
export function Hero() {
  const narrow = useMedia("(max-width: 1023px)");
  return (
    <section id="top" aria-label="Introduction" className="relative">
      <div className="gutter relative flex flex-col pt-24 lg:min-h-[max(100svh,40rem)] lg:justify-center lg:pb-16">
        <Stage scene="hero" props={{ narrow }} className="order-2 -mx-5 h-[min(26rem,96vw)] lg:absolute lg:inset-0 lg:order-none lg:mx-0 lg:h-auto" />
        <div className="frame pointer-events-none relative z-10 max-lg:contents">
          <div className="max-lg:order-1">
            <p className="rise wide text-[1.05rem] text-accent">{site.eyebrow}</p>
            <h1 aria-label={site.headline} className="display words mt-5 max-w-[10.5ch] text-[clamp(2.9rem,min(6.7vw,12.2svh),7.2rem)]">
              {site.headline.split(" ").map((w, i) => <span key={i} aria-hidden><span className="word" style={{ "--i": i } as CSSProperties}>{w}</span>{" "}</span>)}
            </h1>
          </div>
          <div className="pointer-events-auto max-lg:order-3 lg:w-fit">
            <p className="rise mt-7 max-w-[46ch] text-[1.125rem] text-soft [--d:.6s]">{site.intro}</p>
            <div className="rise mt-8 flex flex-wrap items-center gap-2.5 [--d:.72s]">
              <Button asChild><SectionLink to="work">Explore Projects<ArrowDown className="transition-transform group-hover/btn:translate-y-0.5" /></SectionLink></Button>
              <ResumeButton />
              <Button asChild variant="text" className="ml-3"><SectionLink to="contact">Contact Me</SectionLink></Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
