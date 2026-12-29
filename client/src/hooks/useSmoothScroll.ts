import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis } from "@/utils/scroll";
import { useMedia } from "./useMedia";

gsap.registerPlugin(ScrollTrigger);

/** Light wheel smoothing on desktop only. Touch, keyboard and reduced motion keep native scrolling. */
export function useSmoothScroll() {
  const on = useMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
  useEffect(() => {
    if (!on) return;
    const lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); setLenis(null); };
  }, [on]);
}
