/**
 * The camera route as data, and how scrolling maps onto it. No Three.js here, so it loads with the page.
 * Units are metres and the journey runs toward -z. A point with `section` is where the camera stands when that
 * page section is in view; points without one only shape the curve.
 */
export interface Waypoint {
  eye: [number, number, number];
  look: [number, number, number];
  section?: string;
  /** Moves the view's centre sideways on wide screens (share of the width), so the subject clears the text. */
  shift?: number;
  /** How strongly the background is veiled for reading, 0 to 1. */
  calm: number;
}

export const route: Waypoint[] = [
  { section: "top", eye: [0, 15, 172], look: [0, 10, 0], shift: 0.2, calm: 0.02 },
  { eye: [0, 11, 82], look: [0, 13, -20], shift: 0.12, calm: 0.2 },
  { eye: [0, 9, -16], look: [3, 11, -80], calm: 0.34 },
  { section: "about", eye: [-12, 14, -58], look: [18, 17, -112], calm: 0.5 },
  { eye: [-14, 19, -118], look: [14, 17, -152], calm: 0.5 },
  { section: "skills", eye: [2, 27, -178], look: [-8, 17, -260], calm: 0.48 },
  { eye: [9, 24, -250], look: [-4, 18, -330], calm: 0.48 },
  { section: "work", eye: [0, 17, -318], look: [10, 18, -400], calm: 0.56 },
  { eye: [-8, 15, -392], look: [6, 17, -470], calm: 0.56 },
  { section: "architecture", eye: [0, 27, -456], look: [0, 6, -540], calm: 0.46 },
  { eye: [0, 9, -538], look: [0, 8, -625], calm: 0.5 },
  { section: "ai", eye: [-6, 13, -628], look: [6, 15, -695], calm: 0.48 },
  { eye: [-22, 18, -692], look: [8, 17, -722], calm: 0.52 },
  { section: "journey", eye: [-6, 22, -768], look: [20, 46, -862], calm: 0.56 },
  { section: "process", eye: [-22, 46, -822], look: [22, 50, -892], calm: 0.54 },
  { section: "github", eye: [-10, 58, -886], look: [4, 32, -1000], calm: 0.56 },
  { section: "contact", eye: [0, 22, -926], look: [0, 25, -1002], calm: 0.3 },
];

export interface Key { scroll: number; u: number }
export const uOf = (section: string) => { const i = route.findIndex((w) => w.section === section); return i < 0 ? null : i / (route.length - 1); };

/**
 * Turns scroll position into route position, so each section meets its zone whatever its height. A monotone cubic
 * keeps the speed continuous and never runs the camera backwards while the page scrolls forwards.
 */
export function progressAt(keys: Key[], scroll: number) {
  const n = keys.length;
  if (!n) return 0;
  if (scroll <= keys[0].scroll) return keys[0].u;
  if (scroll >= keys[n - 1].scroll) return keys[n - 1].u;
  let i = 0;
  while (scroll > keys[i + 1].scroll) i++;
  const slope = (k: number) => (keys[k + 1].u - keys[k].u) / (keys[k + 1].scroll - keys[k].scroll);
  const tangent = (k: number) => {
    if (k === 0 || k === n - 1) return slope(k === 0 ? 0 : n - 2);
    const a = slope(k - 1), b = slope(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const a = keys[i], b = keys[i + 1], h = b.scroll - a.scroll, t = (scroll - a.scroll) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a.u + (t3 - 2 * t2 + t) * h * tangent(i) + (-2 * t3 + 3 * t2) * b.u + (t3 - t2) * h * tangent(i + 1);
}
