import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/common/Tag";
import { Heading } from "@/components/common/Heading";
import { Segmented } from "@/components/common/Segmented";
import { Reveal } from "@/components/animations/Reveal";
import { Stage } from "@/components/3d/Stage";
import { agentParts, agentRuns, aiExploring, aiImplemented, flowStages } from "@/data/ai";
import { useMedia } from "@/hooks/useMedia";
import { cn } from "@/utils/cn";

const last = flowStages.length - 1;

function Workflow() {
  const [run, setRun] = useState(agentRuns[0]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** Part chosen by the visitor. While null, the panel follows the run. */
  const [chosen, setChosen] = useState<string | null>(null);
  const narrow = useMedia("(max-width: 1023px)");
  const box = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return;
      started.current = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(last);
      else setPlaying(true);
    }, { threshold: 0.35 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), 1700);
    return () => clearTimeout(t);
  }, [playing, step]);
  const jump = (i: number) => { setPlaying(false); setChosen(null); setStep(i); };
  const choose = (id: string) => { setPlaying(false); setChosen(id); setStep(agentParts.find((p) => p.id === id)!.step); };

  const auto = step === 3 ? `a${run.route[0]}` : step === 4 ? `t${run.route[0]}` : `s${step}`;
  const part = agentParts.find((p) => p.id === (chosen ?? auto))!;
  const used = (id: string) => !/^[at]/.test(id) || run.route.includes(Number(id[1]));
  return (
    <div>
      <div className="gutter"><div className="soft-pad frame flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-line pt-6">
        <p className="max-w-[56ch] text-soft">A conceptual demonstration with scripted steps. It shows the pattern I am studying, not a live system. Choose any part to see what it does.</p>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Example request" value={run.id} items={agentRuns} onChange={(id) => { setRun(agentRuns.find((r) => r.id === id)!); setChosen(null); setStep(0); setPlaying(true); }} />
          <Button className="min-h-11 px-5" onClick={() => { setChosen(null); if (step >= last) { setStep(0); setPlaying(true); } else setPlaying(!playing); }}>
            {step >= last ? <><RotateCcw />Run again</> : playing ? <><Pause />Pause</> : <><Play />Run</>}
          </Button>
        </div>
      </div></div>
      <div ref={box}>
        <Stage drag scene="agents" props={{ step, route: run.route, focus: chosen ?? (narrow ? auto : undefined), narrow }} onPick={choose} className="mx-auto h-[21rem] max-w-[120rem] lg:h-[min(72svh,42rem)]">
          {agentParts.filter((p) => !narrow || p.id === part.id).map((p) => <Tag key={p.id} node={p.id} on={p.id === chosen || (!chosen && p.step === step && p.id !== "mem" && used(p.id))} onClick={() => choose(p.id)}>{p.name}</Tag>)}
        </Stage>
      </div>
      <div className="gutter"><div className="soft-pad frame">
        <ol aria-label="Run log" className="grid grid-cols-7 gap-x-2 lg:gap-x-4">
          {flowStages.map((name, i) => (
            <li key={name} className="min-w-0">
              <button type="button" aria-label={name} aria-current={step === i ? "step" : undefined} onClick={() => jump(i)} className={cn("block min-h-11 w-full border-t-2 pt-2.5 text-left font-semibold leading-tight transition-[border-color,color] duration-500", i <= step ? "border-electric" : "border-line", i === step ? "text-accent" : "text-soft")}><span className="max-lg:hidden">{name}</span></button>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-x-16 gap-y-6 lg:min-h-[15rem] lg:grid-cols-[1fr_1.25fr]" aria-live="polite">
          <div>
            <h3 className="display text-[clamp(2rem,3.4vw,3.1rem)]">{part.name}</h3>
            <p className="mt-3 text-xl leading-normal text-soft">{part.purpose}</p>
            <p className="mt-4 max-w-[46ch] border-l-2 border-electric pl-4">{run.log[step]}</p>
          </div>
          <dl className="grid content-start sm:grid-cols-2 sm:gap-x-10">
            {([["Input", part.input], ["Output", part.output], ["Tools used", part.tools], ["Related technology", part.tech]] as const).map(([k, v]) => <div key={k} className="border-t border-line py-3.5"><dt className="text-[0.95rem] text-dim">{k}</dt><dd className="m-0 mt-0.5 text-lg font-medium leading-snug">{v}</dd></div>)}
          </dl>
        </div>
      </div></div>
    </div>
  );
}

const Topics = ({ list, dashed }: { list: { term: string; detail: string }[]; dashed?: boolean }) => (
  <dl className="mt-5">{list.map((p) => <div key={p.term} className={cn("grid gap-x-5 border-t border-line py-3 sm:grid-cols-[11rem_1fr]", dashed && "border-dashed border-dim/60")}><dt className="font-semibold">{p.term}</dt><dd className="m-0 text-soft">{p.detail}</dd></div>)}</dl>
);

export const AIEngineering = () => (
  <section id="ai" data-tint="1" aria-labelledby="ai-h" className="band">
    <div className="gutter"><div className="frame">
      <Heading id="ai-h" split lead="What I have shipped and what I am still studying are kept apart here.">Building Intelligent Systems.</Heading>
    </div></div>
    <div className="mt-10"><Workflow /></div>
    <div className="gutter mt-[clamp(3.5rem,6vw,6rem)]"><div className="frame grid gap-x-16 gap-y-12 lg:grid-cols-[1.2fr_1fr]">
      <Reveal className="soft-pad">
        <p className="font-semibold text-good">Implemented in a project</p>
        <h3 className="display mt-3 text-[clamp(1.9rem,3.2vw,3rem)]">{aiImplemented.title}</h3>
        <p className="mt-5 max-w-[60ch] text-lg text-soft">{aiImplemented.body}</p>
        <Topics list={aiImplemented.points} />
        <Button asChild variant="text" className="mt-3"><Link to={`/work/${aiImplemented.project}`}>Read the HISAAB case study<ArrowUpRight /></Link></Button>
      </Reveal>
      <Reveal className="soft-pad">
        <p className="font-semibold text-accent">Studying, not claimed as production work</p>
        <h3 className="display mt-3 text-[clamp(1.9rem,3.2vw,3rem)]">Agents, orchestration and retrieval</h3>
        <Topics list={aiExploring} dashed />
      </Reveal>
    </div></div>
  </section>
);
