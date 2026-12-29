import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";
const listeners = new Set<() => void>();
const root = document.documentElement;

export const getTheme = (): Theme => (root.dataset.theme === "dark" ? "dark" : "light");
export const onTheme = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

const paintBar = () => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getTheme() === "dark" ? "#06070b" : "#f1f1f0");
paintBar();

function apply(t: Theme) {
  root.dataset.theme = t;
  paintBar();
  listeners.forEach((l) => l());
}

/** Saves the choice and crossfades the page. The 3D materials blend on their own. */
export function setTheme(t: Theme) {
  try { localStorage.setItem("theme", t); } catch { /* storage blocked: the choice lasts for this visit */ }
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) apply(t);
  else document.startViewTransition(() => flushSync(() => apply(t)));
}

// Keep several open tabs in step.
window.addEventListener("storage", (e) => { if (e.key === "theme" && (e.newValue === "light" || e.newValue === "dark")) apply(e.newValue); });

export const useTheme = () => useSyncExternalStore(onTheme, getTheme);
