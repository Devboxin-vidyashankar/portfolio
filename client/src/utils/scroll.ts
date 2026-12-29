import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };

/** Scrolls to a section, or to the top for null. Works with or without smooth scrolling. */
export function scrollToId(id: string | null, instant = false) {
  const el = id ? document.getElementById(id) : null;
  if (id && !el) return;
  // The page may have just changed height, and Lenis caches its limit.
  lenis?.resize();
  if (lenis) lenis.scrollTo(el ?? 0, { immediate: instant, force: true });
  else if (el) el.scrollIntoView({ behavior: "auto" });
  else window.scrollTo(0, 0);
  if (el) {
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
}
