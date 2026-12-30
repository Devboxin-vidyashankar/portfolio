import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { parts } from "./layout";
import { sample } from "./path";
import { progressAt, route, uOf } from "./route";

describe("campus", () => {
  it("keeps the camera clear of every structure", () => {
    const eye = new THREE.Vector3(), look = new THREE.Vector3(), local = new THREE.Vector3(), q = new THREE.Quaternion();
    const hits = new Set<string>();
    for (let i = 0; i <= 4000; i++) {
      sample(i / 4000, eye, look);
      for (const p of parts) {
        if (p.shape === "ring" || p.shape === "arch") continue;
        q.setFromEuler(new THREE.Euler(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0)).invert();
        local.set(eye.x - p.x, eye.y - p.y, eye.z - p.z).applyQuaternion(q);
        const gap = 1.2;
        if (Math.abs(local.x) < p.sx / 2 + gap && Math.abs(local.y) < p.sy / 2 + gap && Math.abs(local.z) < p.sz / 2 + gap)
          hits.add(`u=${(i / 4000).toFixed(3)} ${p.shape} ${p.m} at ${p.x},${p.y},${p.z}`);
      }
    }
    expect([...hits].slice(0, 8)).toEqual([]);
  });

  it("maps scrolling forwards onto travelling forwards", () => {
    const keys = [{ scroll: 0, u: 0 }, { scroll: 800, u: uOf("about")! }, { scroll: 1000, u: uOf("skills")! }, { scroll: 9000, u: 1 }];
    let last = -1;
    for (let s = 0; s <= 9000; s += 7) {
      const u = progressAt(keys, s);
      expect(u).toBeGreaterThanOrEqual(last);
      expect(u).toBeLessThanOrEqual(1);
      last = u;
    }
    expect(progressAt(keys, 800)).toBeCloseTo(uOf("about")!);
  });

  it("has a viewpoint for the first and last section", () => {
    expect(uOf("top")).toBe(0);
    expect(uOf("contact")).toBe(1);
    expect(route.at(-1)!.section).toBe("contact");
  });
});
