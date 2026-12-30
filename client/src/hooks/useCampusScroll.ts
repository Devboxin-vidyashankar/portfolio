import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journey } from "@/components/background3d/journey";
import { route, uOf, type Key } from "@/components/background3d/route";
import { kick } from "@/components/3d/store";

gsap.registerPlugin(ScrollTrigger);

/** Ties the camera route to the real position of every section, and follows the page as it scrolls. */
export function useCampusScroll(pathname: string) {
  useEffect(() => {
    const measure = (max: number) => {
      const keys: Key[] = [];
      if (pathname === "/") {
        for (const w of route) {
          const el = w.section && document.getElementById(w.section);
          if (!el) continue;
          /* A section is "in view" once its title has reached the upper third of the screen. */
          const at = Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3));
          const last = keys[keys.length - 1];
          if (!last || at > last.scroll + 1) keys.push({ scroll: at, u: uOf(w.section!)! });
        }
        if (keys.length) { keys[0].scroll = 0; const end = keys[keys.length - 1]; if (max > end.scroll + 1) keys.push({ scroll: max, u: 1 }); else end.u = 1; }
      } else {
        /* Case studies stand in the software district and move on a little as they are read. */
        keys.push({ scroll: 0, u: uOf("work")! }, { scroll: Math.max(1, max), u: (uOf("work")! + uOf("architecture")!) / 2 });
      }
      journey.keys = keys;
    };
    const update = (self: ScrollTrigger) => { journey.scroll = self.scroll(); kick(); };
    const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: (s) => { measure(s.end); update(s); } });
    measure(trigger.end);
    update(trigger);
    /* Fonts, images and filters change the page's height. */
    let timer = 0;
    const resized = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(), 200); });
    resized.observe(document.body);
    return () => { clearTimeout(timer); resized.disconnect(); trigger.kill(); };
  }, [pathname]);
}
