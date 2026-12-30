import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import { Heading } from "@/components/common/Heading";
import { ProjectLinks } from "@/components/common/ProjectLinks";
import { Tag } from "@/components/common/Tag";
import { TechIcon } from "@/components/common/TechIcon";
import { Stage, viewControls } from "@/components/3d/Stage";
import { architectureLayers, architectureLinks } from "@/data/architecture";
import { tierLabel } from "@/data/skills";
import { useMedia } from "@/hooks/useMedia";
import { cn } from "@/utils/cn";

const all = architectureLayers.flatMap((l) => l.nodes);
const layerOf = (id: string) => architectureLayers.findIndex((l) => l.nodes.some((n) => n.id === id));

export function Architecture() {
  const [id, setId] = useState("requests");
  /** Layer in close-up, or -1 for the whole system. */
  const [layer, setLayer] = useState(-1);
  const narrow = useMedia("(max-width: 1023px)");
  const node = all.find((n) => n.id === id)!;
  const near = useMemo(() => [...new Set(architectureLinks.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : [])))], [id]);
  const box = useRef<HTMLDivElement>(null);
  const view = () => viewControls(box.current);
  const pick = (next: string) => { setId(next); if (layer >= 0) setLayer(layerOf(next)); };
  const open = (i: number) => { view().reset(); setLayer(i); if (i >= 0 && layerOf(id) !== i) setId(architectureLayers[i].nodes[0].id); };
  const controls = [
    ["Turn left", RotateCcw, () => view().turn(0.3)], ["Turn right", RotateCw, () => view().turn(-0.3)],
    ["Zoom in", Plus, () => view().zoom(1.2)], ["Zoom out", Minus, () => view().zoom(1 / 1.2)],
  ] as const;
  const shown = narrow ? [node] : layer >= 0 ? architectureLayers[layer].nodes : [node, ...near.map((n) => all.find((x) => x.id === n)!)];

  return (
    <section id="architecture" aria-labelledby="arch-h" className="band">
      <div className="gutter"><div className="frame">
        <Heading id="arch-h" split lead="Six layers, in the order a request meets them. Open a layer to move the camera there, and choose any part to follow its connections.">Understanding Systems. Engineering at Scale.</Heading>
        <div role="group" aria-label="Layers" className="soft-pad mt-10 hidden grid-cols-7 border-b border-line lg:grid">
          {[{ id: "all", name: "Whole system" }, ...architectureLayers].map((l, i) => (
            <button key={l.id} type="button" aria-pressed={layer === i - 1} onClick={() => open(i - 1)}
              className={cn("-mb-px min-h-12 border-b-2 pb-3 pr-2 text-left font-semibold leading-tight transition-colors duration-300", layer === i - 1 ? "border-electric text-ink" : "border-transparent text-soft hover:text-ink")}>
              {i > 0 && <span className="mr-2 tabular-nums text-dim">{i}</span>}{l.name}
            </button>
          ))}
        </div>
      </div></div>
      <div className="relative mt-8 lg:mt-0">
        <div ref={box}>
          <Stage drag scene="architecture" props={{ active: id, layer, narrow }} onPick={pick} className="h-[23rem] lg:h-[min(92svh,54rem)]">
            {shown.map((n) => <Tag key={n.id} node={n.id} on={n.id === id} onClick={() => pick(n.id)}>{n.name}</Tag>)}
          </Stage>
        </div>
        <div className="gutter pointer-events-none lg:absolute lg:inset-0"><div className="frame relative h-full">
          <div className="gl-only pointer-events-auto absolute bottom-8 left-0 hidden gap-1.5 lg:flex">
            {controls.map(([label, Icon, run]) => <button key={label} type="button" aria-label={label} title={label} onClick={run} className="frost grid size-11 place-items-center rounded-lg text-soft hover:text-accent"><Icon className="size-4.5" /></button>)}
          </div>
          <div className="panel pointer-events-auto rounded-2xl p-6 lg:absolute lg:right-0 lg:top-10 lg:w-[22rem] lg:p-7" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                <p className="flex items-center gap-2.5 text-dim"><TechIcon id={node.id} className="size-5 text-accent" />{architectureLayers[layerOf(id)].name}</p>
                <h3 className="display mt-3 text-[2.1rem]">{node.name}</h3>
                <dl className="mt-5 grid gap-4">
                  {([["Purpose", node.purpose], ["How it works", node.how], ["Where I use it", node.where]] as const).map(([k, v]) => <div key={k}><dt className="text-[0.95rem] text-dim">{k}</dt><dd className="m-0 leading-normal">{v}</dd></div>)}
                  <div><dt className="text-[0.95rem] text-dim">Connects to</dt><dd className="m-0 flex flex-wrap gap-x-4">{near.map((n) => <button key={n} type="button" onClick={() => pick(n)} className="min-h-9 font-medium text-accent hover:underline">{all.find((x) => x.id === n)!.name}</button>)}</dd></div>
                  {node.projects.length > 0 ? <div><dt className="text-[0.95rem] text-dim">Related projects</dt><dd className="m-0"><ProjectLinks slugs={node.projects} /></dd></div> : <p className="text-dim">{tierLabel[node.tier]}</p>}
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div></div>
      </div>
      {/* The same parts as a plain list: on small screens, and wherever 3D is unavailable. */}
      <div className="parts-list gutter mt-8 lg:hidden"><div className="soft-pad frame">
        {architectureLayers.map((l, i) => (
          <div key={l.id} role="group" aria-label={`${l.name} layer`} className="border-t border-line py-4">
            <h3 className="wide text-lg"><span className="mr-3 tabular-nums text-dim">{i + 1}</span>{l.name}</h3>
            <p className="mt-1 text-soft">{l.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {l.nodes.map((n) => <button key={n.id} type="button" aria-pressed={n.id === id} onClick={() => setId(n.id)} className={cn("flex min-h-11 items-center gap-2 rounded-lg border px-3 font-medium", n.id === id ? "border-electric bg-electric text-white" : "border-line text-soft")}><TechIcon id={n.id} className="size-4" />{n.name}</button>)}
            </div>
          </div>
        ))}
      </div></div>
    </section>
  );
}
