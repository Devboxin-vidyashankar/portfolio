import * as THREE from "three";
import { brandPath } from "@/components/common/TechIcon";

/** Every printed word and logo on the models lives in one texture, packed row by row as models ask for it. */
const W = 2048, H = 2048, FONT = "'Instrument Sans Variable','Helvetica Neue',Arial,sans-serif";
export interface Slot { u0: number; v0: number; u1: number; v1: number; aspect: number }
interface Item extends Slot { key: string; x: number; y: number; w: number; h: number }

const items = new Map<string, Item>();
let ctx: CanvasRenderingContext2D | null = null, tex: THREE.CanvasTexture | null = null;
let px = 2, py = 2, row = 0, queued = false;

export function atlasTexture() {
  if (!tex) {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    ctx = c.getContext("2d")!;
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  }
  return tex;
}
const setFont = (weight = 600) => { ctx!.font = `${weight} 50px ${FONT}`; ctx!.textBaseline = "alphabetic"; ctx!.fillStyle = "#fff"; };

const VY = "M3 4 14.5 29 26 4 34.5 17M43 4 34.5 17V30";
function draw(i: Item) {
  const c = ctx!;
  c.clearRect(i.x, i.y, i.w, i.h);
  c.save();
  if (i.key.startsWith("logo:")) {
    const id = i.key.slice(5);
    c.translate(i.x + 6, i.y + 6);
    c.fillStyle = c.strokeStyle = "#fff";
    if (id === "vy") { c.scale(240 / 48, 240 / 48); c.lineWidth = 4.2; c.lineJoin = "bevel"; c.stroke(new Path2D(VY)); }
    else { const k = (i.w - 12) / 24; c.scale(k, k); c.fill(new Path2D(brandPath(id)!)); }
  } else { setFont(); c.fillText(i.key, i.x + 4, i.y + 49); }
  c.restore();
}
const upload = () => { if (!queued) { queued = true; queueMicrotask(() => { queued = false; if (tex) tex.needsUpdate = true; }); } };

/** The place of a word, or of "logo:id". Drawn once and shared after that. */
export function slot(key: string): Slot {
  let i = items.get(key);
  if (i) return i;
  atlasTexture();
  let w: number, h: number;
  if (key === "logo:vy") { w = 252; h = 182; } else if (key.startsWith("logo:")) { w = h = 140; } else { setFont(); w = Math.ceil(ctx!.measureText(key).width * 1.08) + 10; h = 66; }
  if (px + w > W) { px = 2; py += row + 4; row = 0; }
  if (py + h > H) return { u0: 0, v0: 0, u1: 0, v1: 0, aspect: w / h };
  i = { key, x: px, y: py, w, h, u0: px / W, u1: (px + w) / W, v0: 1 - (py + h) / H, v1: 1 - py / H, aspect: w / h };
  px += w + 4; row = Math.max(row, h);
  items.set(key, i);
  draw(i); upload();
  return i;
}
/** Repeats the drawing once the web font has arrived. */
export function redrawAtlas() { if (ctx) { items.forEach(draw); upload(); } }
