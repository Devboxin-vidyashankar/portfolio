import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";

gsap.registerPlugin(ScrollTrigger);

/** Reports the section in view, for the header. */
export function useSections(key: string) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    document.querySelectorAll<HTMLElement>("section[id]").forEach((el) => {
      triggers.push(ScrollTrigger.create({
        trigger: el, start: "top 45%", end: "bottom 45%",
        onToggle: (s) => {
          setActive((a) => (s.isActive ? el.id : a === el.id ? null : a));
        },
      }));
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { triggers.forEach((t) => t.kill()); setActive(null); };
  }, [key]);
  return active;
}
