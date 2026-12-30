import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heading } from "@/components/common/Heading";
import { ProjectLinks } from "@/components/common/ProjectLinks";
import { TechIcon } from "@/components/common/TechIcon";
import { Tag } from "@/components/common/Tag";
import { Stage } from "@/components/3d/Stage";
import { skillCategories, tierLabel } from "@/data/skills";
import { useMedia } from "@/hooks/useMedia";
import type { Skill } from "@/types";
import { cn } from "@/utils/cn";

export function Skills() {
  const [ci, setCi] = useState(0);
  const cat = skillCategories[ci];
  const [skill, setSkill] = useState<Skill>(cat.skills[0]);
  const narrow = useMedia("(max-width: 1023px)");
  const pick = (id: string) => { const s = cat.skills.find((x) => x.id === id); if (s) setSkill(s); };
  return (
    <section id="skills" data-tint="1" aria-labelledby="skills-h" className="band">
      <div className="gutter">
        <div className="frame">
          <Heading id="skills-h" split lead="Each group is a working model. Choose a part to see what I use it for and in which projects.">My Technical Universe.</Heading>
          <div role="group" aria-label="Skill categories" className="soft-pad mt-10 flex overflow-x-auto border-b border-line [scrollbar-width:none] lg:grid lg:grid-cols-6">
            {skillCategories.map((c, i) => (
              <button key={c.id} type="button" aria-pressed={i === ci} onClick={() => { setCi(i); setSkill(c.skills[0]); }}
                className={cn("wide relative shrink-0 px-4 py-4 text-left text-[clamp(1.05rem,1.5vw,1.35rem)] transition-colors duration-300 first:pl-0 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-electric after:transition-transform after:duration-500 after:ease-machine lg:px-0", i === ci ? "text-ink" : "text-dim after:scale-x-0 hover:text-ink")}>{c.short}</button>
            ))}
          </div>
        </div>
      </div>
      <Stage key={cat.id} drag scene={`tech:${cat.id}`} props={{ active: skill.id, narrow }} onPick={pick} className="mx-auto h-[21rem] max-w-[110rem] lg:h-[min(74svh,43rem)]">
        {cat.skills.map((s) => (!narrow || s.id === skill.id) && <Tag key={s.id} node={s.id} on={s.id === skill.id} onClick={() => setSkill(s)}>{s.name}</Tag>)}
      </Stage>
      <div className="gutter">
        <div className="soft-pad frame grid gap-x-16 gap-y-8 border-t border-line pt-8 lg:grid-cols-[1.15fr_1fr]">
          <div className="lg:min-h-[13.5rem]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={skill.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="grid grid-cols-[auto_1fr] gap-x-6">
                <TechIcon id={skill.id} className="mt-1.5 size-9 text-accent" />
                <div>
                  <h3 className="display text-[clamp(2rem,3.4vw,3.1rem)]">{skill.name}</h3>
                  <p className="mt-4 max-w-[52ch] text-xl leading-normal text-soft">{skill.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-6"><p className="text-dim">{tierLabel[skill.tier]}</p>{!!skill.projects?.length && <ProjectLinks slugs={skill.projects} />}</div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div>
            <p className="text-dim">{cat.name}</p>
            <ul className="mt-3 flex flex-wrap gap-x-1.5 gap-y-1.5" aria-label={`All ${cat.name} skills`}>
              {cat.skills.map((s) => (
                <li key={s.id}><button type="button" onClick={() => setSkill(s)} aria-pressed={skill.id === s.id}
                  className={cn("min-h-10 rounded-lg border px-3 font-medium transition-colors", skill.id === s.id ? "border-electric bg-electric text-white" : "border-line text-soft hover:border-ink hover:text-ink", s.tier === "exploring" && skill.id !== s.id && "border-dashed border-dim")}>{s.name}</button></li>
              ))}
            </ul>
            <p className="mt-4 text-[0.95rem] text-dim">Dashed outlines mark topics I am studying.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
