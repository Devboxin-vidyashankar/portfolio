/**
 * The link between the page and the single WebGL canvas behind it. No Three.js in here, so sections stay
 * light and the 3D code can load after first paint.
 */
export type SceneName = "hero" | "about" | "process" | "contact" | "architecture" | "agents" | `tech:${string}` | `project:${string}`;

export interface StageEntry {
  id: number;
  el: HTMLElement;
  scene: SceneName;
  props: Record<string, unknown>;
  drag: boolean;
  /** Close enough to the viewport to be worth building. */
  near: boolean;
  onPick?: (id: string) => void;
  onHover?: (id: string | null) => void;
  /** View offset set by dragging, in radians, and zoom factor. */
  orbit: { az: number; pol: number; zoom: number };
}

let entries: StageEntry[] = [];
const subs = new Set<() => void>();
const emit = () => { entries = [...entries]; subs.forEach((f) => f()); };
let uid = 0;

export const stages = {
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  get: () => entries,
  add(e: Omit<StageEntry, "id" | "near" | "orbit">) {
    const entry: StageEntry = { ...e, id: ++uid, near: false, orbit: { az: 0, pol: 0, zoom: 1 } };
    entries.push(entry);
    emit();
    return entry;
  },
  remove(e: StageEntry) { entries = entries.filter((x) => x !== e); emit(); },
  update(e: StageEntry, patch: Partial<StageEntry>) { Object.assign(e, patch); emit(); kick(); },
};

/** With reduced motion, frames are only drawn for a moment after something changed. */
export const demand = { until: 0 };
export const kick = (ms = 900) => { demand.until = Math.max(demand.until, performance.now() + ms); };

/** Set while something opaque covers the whole page, so the canvas behind it stops drawing. */
let covered = false;
const coverSubs = new Set<() => void>();
export const cover = {
  subscribe: (f: () => void) => { coverSubs.add(f); return () => { coverSubs.delete(f); }; },
  get: () => covered,
  set: (v: boolean) => { if (v === covered) return; covered = v; coverSubs.forEach((f) => f()); if (!v) kick(); },
};
