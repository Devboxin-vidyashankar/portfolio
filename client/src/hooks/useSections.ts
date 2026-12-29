import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ambience } from "@/components/3d/store";

gsap.registerPlugin(ScrollTrigger);

/** Reports the section in view, and feeds page progress and section tint to the 3D environment. */
export function useSections(key: string) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const triggers = [ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { ambience.page = s.progress; }, onRefresh: (s) => { ambience.page = s.progress; } })];
    document.querySelectorAll<HTMLElement>("section[id]").forEach((el) => {
      triggers.push(ScrollTrigger.create({
        trigger: el, start: "top 45%", end: "bottom 45%",
        onToggle: (s) => {
          if (s.isActive) ambience.tint = Number(el.dataset.tint ?? 0);
          setActive((a) => (s.isActive ? el.id : a === el.id ? null : a));
        },
      }));
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { triggers.forEach((t) => t.kill()); setActive(null); ambience.tint = 0; };
  }, [key]);
  return active;
}
