import * as THREE from "three";
import { route } from "./route";

/** The route as two smooth curves: where the camera is and what it looks at. */
const curve = (key: "eye" | "look") => new THREE.CatmullRomCurve3(route.map((w) => new THREE.Vector3(...w[key])), false, "centripetal");
const eyes = curve("eye"), looks = curve("look");
const clamp01 = THREE.MathUtils.clamp;

/** Camera position and target at u (0 to 1). Every waypoint sits at index / (count - 1). */
export function sample(u: number, eye: THREE.Vector3, look: THREE.Vector3) {
  const t = clamp01(u, 0, 1);
  eyes.getPoint(t, eye);
  looks.getPoint(t, look);
}

/** Per-waypoint numbers, blended along the route. */
export function blend(u: number, key: "shift" | "calm") {
  const at = clamp01(u, 0, 1) * (route.length - 1), i = Math.min(route.length - 2, Math.floor(at));
  return THREE.MathUtils.lerp(route[i][key] ?? 0, route[i + 1][key] ?? 0, THREE.MathUtils.smoothstep(at - i, 0, 1));
}

