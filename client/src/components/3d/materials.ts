import * as THREE from "three";
import { getTheme } from "@/hooks/useTheme";
import { atlasTexture, redrawAtlas } from "./atlas";
import { screenTexture } from "./screens";
import { boardTextures } from "./boards";

/**
 * One material library for every model. Each entry has a light-studio and a dark-studio version, and switching theme
 * blends between them, so no scene contains theme code. Names are kept on export: the Blender render script reads them.
 */
interface Look { color: string; metalness?: number; roughness?: number; opacity?: number; emissive?: number; env?: number; coat?: number }
interface Def { looks: [Look, Look]; grain?: "brush" | "fine"; glass?: boolean }

const defs = {
  /** Satin aluminium, or dark titanium. */
  alu: { grain: "brush", looks: [{ color: "#dfe2e6", metalness: 1, roughness: 0.34, env: 1.05 }, { color: "#a3acbc", metalness: 1, roughness: 0.36, env: 1.5 }] },
  /** Polished edges, screws, heat spreaders. */
  steel: { grain: "brush", looks: [{ color: "#e9ebee", metalness: 1, roughness: 0.17, env: 1.1 }, { color: "#b9c2d2", metalness: 1, roughness: 0.17, env: 1.3 }] },
  /** Darker structural metal. */
  titan: { grain: "brush", looks: [{ color: "#8d949e", metalness: 1, roughness: 0.4, env: 1 }, { color: "#687284", metalness: 1, roughness: 0.38, env: 1.7 }] },
  /** White ceramic, or black ceramic. */
  ceramic: { grain: "fine", looks: [{ color: "#f5f5f3", roughness: 0.46, env: 0.8, coat: 0.25 }, { color: "#3a4253", roughness: 0.42, env: 1.5, coat: 0.4 }] },
  /** Black technical plastic, glass bezels, chip packages. */
  ink: { grain: "fine", looks: [{ color: "#171c25", roughness: 0.42, env: 0.7, coat: 0.3 }, { color: "#191e29", roughness: 0.4, env: 1.5, coat: 0.4 }] },
  rubber: { grain: "fine", looks: [{ color: "#2a303b", roughness: 0.78, env: 0.45 }, { color: "#14171e", roughness: 0.74, env: 0.8 }] },
  /** Solder mask between the drawn traces. */
  mask: { grain: "fine", looks: [{ color: "#12305c", roughness: 0.5, env: 0.7 }, { color: "#0a1730", roughness: 0.46, env: 1 }] },
  copper: { grain: "brush", looks: [{ color: "#e2935f", metalness: 1, roughness: 0.27, env: 1.05 }, { color: "#cf7f4d", metalness: 1, roughness: 0.27, env: 1.4 }] },
  gold: { looks: [{ color: "#e6bd6c", metalness: 1, roughness: 0.26, env: 1.05 }, { color: "#d9ab55", metalness: 1, roughness: 0.26, env: 1.35 }] },
  /** Anodised blue aluminium. */
  blue: { grain: "brush", looks: [{ color: "#2456c9", metalness: 0.75, roughness: 0.33, env: 1.25 }, { color: "#1d47b8", metalness: 0.8, roughness: 0.32, env: 1.8 }] },
  paper: { grain: "fine", looks: [{ color: "#fbfbf9", roughness: 0.85, env: 0.75 }, { color: "#c9cfdb", roughness: 0.85, env: 0.6 }] },
  glass: { glass: true, looks: [{ color: "#dbe8f2", roughness: 0.05, opacity: 0.1, env: 1.5 }, { color: "#8fb0e6", roughness: 0.05, opacity: 0.08, env: 2.1 }] },
  smoke: { glass: true, looks: [{ color: "#33425c", roughness: 0.07, opacity: 0.36, env: 1.5 }, { color: "#0c1424", roughness: 0.07, opacity: 0.5, env: 2.2 }] },
  /** Indicator lights. */
  led: { looks: [{ color: "#2f6bff", roughness: 0.5, emissive: 1.1, env: 0.2 }, { color: "#5b8dff", roughness: 0.5, emissive: 2.4, env: 0.2 }] },
  ledg: { looks: [{ color: "#1fae74", roughness: 0.5, emissive: 0.9, env: 0.2 }, { color: "#46e0a0", roughness: 0.5, emissive: 1.9, env: 0.2 }] },
  ledw: { looks: [{ color: "#ffffff", roughness: 0.5, emissive: 0.7, env: 0.2 }, { color: "#dfe9ff", roughness: 0.5, emissive: 1.5, env: 0.2 }] },
} satisfies Record<string, Def>;

export type Mat = keyof typeof defs | "ao" | "print" | "printw" | "printb" | `#${string}` | `screen:${string}` | `board:${string}`;

let mix = getTheme() === "dark" ? 1 : 0;
export const themeMix = () => mix;
const uTime = { value: 0 };
export const setTime = (t: number) => { uTime.value = t; };

type Entry = { m: THREE.Material; paint: () => void };
const library = new Map<string, Entry>();
const lerp = (a = 0, b = 0) => a + (b - a) * mix;

/* Surface noise: brushed lines on metal, a fine tooth on plastics. Sampled in object space, so no model needs its own UVs. */
const grain = (() => {
  const n = 256, d = new Uint8Array(n * n * 4);
  let s = 7;
  for (let i = 0; i < n * n; i++) { s = (s * 16807) % 2147483647; d.fill((s / 2147483647) * 255, i * 4, i * 4 + 4); }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
})();
const GRAIN_V = (v: string) => v.replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec3 vON;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP=position; vON=normal;");
const addGrain = (m: THREE.Material, kind: "brush" | "fine") => {
  const [k, amount, tone] = kind === "brush" ? ["vec2(.09,2.6)", ".26", ".09"] : ["vec2(2.2,2.2)", ".12", ".03"];
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrain = { value: grain };
    s.vertexShader = GRAIN_V(s.vertexShader);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec3 vON; uniform sampler2D uGrain;")
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        vec3 an=abs(vON); vec2 gp=an.y>.6?vOP.xz:(an.x>an.z?vOP.zy:vOP.xy);
        float gr=texture2D(uGrain,gp*${k}).r-.5;
        roughnessFactor=clamp(roughnessFactor+gr*${amount},.05,1.); diffuseColor.rgb*=1.+gr*${tone};`);
  };
  m.customProgramCacheKey = () => kind;
};
/** Glass is clear face-on and closes up toward its edges and highlights, which is what makes it read as thick. */
const addFresnel = (m: THREE.Material) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
      float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);
      diffuseColor.a=clamp(opacity+fr*.42+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3))*.55,0.,.92);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "glass";
};

function solid(name: string, d: Def): Entry {
  const [a, b] = d.looks;
  const coat = a.coat !== undefined;
  const m = d.glass || coat ? new THREE.MeshPhysicalMaterial() : new THREE.MeshStandardMaterial();
  if (d.glass) { m.transparent = true; m.depthWrite = false; addFresnel(m); }
  if (d.grain) addGrain(m, d.grain);
  const ca = new THREE.Color(a.color), cb = new THREE.Color(b.color);
  const paint = () => {
    m.color.lerpColors(ca, cb, mix);
    if (a.emissive) { m.emissive.copy(m.color); m.emissiveIntensity = lerp(a.emissive, b.emissive); }
    m.metalness = lerp(a.metalness, b.metalness); m.roughness = lerp(a.roughness, b.roughness);
    m.envMapIntensity = lerp(a.env, b.env);
    if (d.glass) m.opacity = lerp(a.opacity, b.opacity);
    if (coat) { (m as THREE.MeshPhysicalMaterial).clearcoat = lerp(a.coat, b.coat); (m as THREE.MeshPhysicalMaterial).clearcoatRoughness = 0.22; }
  };
  m.name = name;
  return { m, paint };
}

/** A lit display behind glass. Light and dark interfaces are separate drawings. */
function screen(name: string): Entry {
  const m = new THREE.MeshStandardMaterial({ color: "#05070b", emissive: "#ffffff", roughness: 0.16, metalness: 0 });
  m.name = name;
  return { m, paint: () => {
    const t = screenTexture(name.slice(7), mix > 0.5);
    if (m.emissiveMap !== t) { const first = !m.emissiveMap; m.emissiveMap = t; if (first) m.needsUpdate = true; }
    m.emissiveIntensity = lerp(0.94, 0.86); m.envMapIntensity = lerp(0.35, 0.5);
  } };
}

/** Circuit board. The second texture holds each trace's distance from its source, so signals can travel along the copper. */
function board(name: string): Entry {
  const { map, flow } = boardTextures(name.slice(6));
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.15 });
  m.name = name;
  const pulse = { value: new THREE.Color() }, ca = new THREE.Color("#5f97ff"), cb = new THREE.Color("#6d9dff");
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlow = { value: flow }; s.uniforms.uTime = uTime; s.uniforms.uPulse = pulse;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uFlow; uniform float uTime; uniform vec3 uPulse;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nvec4 fl=texture2D(uFlow,vMapUv); roughnessFactor=mix(roughnessFactor,.28,fl.b); ")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.9,fl.b);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat q=fract(fl.g*2.-uTime*.32); totalEmissiveRadiance+=uPulse*fl.r*(smoothstep(.72,1.,q)*2.2+.16);");
  };
  m.customProgramCacheKey = () => "board";
  return { m, paint: () => { m.color.setScalar(lerp(1, 0.62)); m.envMapIntensity = lerp(0.7, 1); pulse.value.lerpColors(ca, cb, mix).multiplyScalar(lerp(0.75, 1.5)); } };
}

/** Silk-screened and laser-etched marks: one texture for every word and logo on the site. */
function print(name: string): Entry {
  const [a, b] = { print: ["#39424f", "#e4eaf5"], printw: ["#eef2f8", "#d5deee"], printb: ["#1c4fd6", "#7da4ff"] }[name as "print"];
  const m = new THREE.MeshStandardMaterial({ map: atlasTexture(), transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.name = name;
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return { m, paint: () => { m.color.lerpColors(ca, cb, mix); m.emissive.copy(m.color); m.emissiveIntensity = name === "print" ? lerp(0.05, 0.6) : lerp(0.25, 0.5); m.envMapIntensity = 0.6; } };
}

/** Contact shadow where one part rests on another. */
function contact(): Entry {
  const u = { uA: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform float uA; varying vec2 vUv; void main(){ float a=max(0.,1.-length(vUv)); gl_FragColor=vec4(.02,.035,.075,a*a*(3.-2.*a)*uA); }",
  });
  m.name = "ao";
  return { m, paint: () => { u.uA.value = lerp(0.42, 0.72); } };
}

/** Any material by name. Project colours are written as "#rrggbb". */
export function mat(name: Mat): THREE.Material {
  let e = library.get(name);
  if (!e) {
    if (name in defs) e = solid(name, defs[name as keyof typeof defs]);
    else if (name === "ao") e = contact();
    else if (name.startsWith("print")) e = print(name);
    else if (name.startsWith("screen:")) e = screen(name);
    else if (name.startsWith("board:")) e = board(name);
    else e = solid(name, { grain: "fine", looks: [{ color: name, roughness: 0.42, env: 0.75, coat: 0.4 }, { color: name, roughness: 0.4, env: 0.9, coat: 0.5 }] });
    library.set(name, e);
    e.paint();
  }
  return e.m;
}

/* Cables and light channels. uv.x is the length along the path in world units, so signals move at one speed everywhere. */
const cable = (live: boolean): Entry => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 });
  m.name = live ? "cable-live" : "cable";
  const pulse = { value: new THREE.Color() };
  const [a, b] = (live ? ["#2a62e8", "#2c5fe0"] : ["#aab2bf", "#2c3442"]).map((c) => new THREE.Color(c));
  const pa = new THREE.Color("#3f7bff"), pb = new THREE.Color("#8db2ff");
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uTime; s.uniforms.uPulse = pulse;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLen;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLen=uv.x;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLen; uniform float uTime; uniform vec3 uPulse;")
      .replace("#include <emissivemap_fragment>", live
        ? "float q=fract(vLen*.62-uTime*.85); totalEmissiveRadiance+=uPulse*(.28+smoothstep(.55,1.,q)*1.7);"
        : "float q=fract(vLen*.24-uTime*.12); totalEmissiveRadiance+=uPulse*smoothstep(.93,1.,q)*.7;");
  };
  m.customProgramCacheKey = () => m.name;
  return { m, paint: () => { m.color.lerpColors(a, b, mix); pulse.value.lerpColors(pa, pb, mix).multiplyScalar(lerp(0.8, 1.35)); m.envMapIntensity = lerp(0.7, 1); } };
};
library.set("cable", cable(false)); library.set("cable-live", cable(true));
export const cables = { idle: library.get("cable")!.m, live: library.get("cable-live")!.m };

export const shadowCatcher = new THREE.ShadowMaterial({ color: "#0a1226", opacity: 0.14 });

/* Studio reflections, baked once per theme: large softboxes, thin strips, and dark flags that give metal its contrast. */
function studio(gl: THREE.WebGLRenderer, dark: boolean) {
  const s = new THREE.Scene();
  const trash: { dispose(): void }[] = [];
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); s.add(o); trash.push(geo, m); return o; };
  const [top, mid, low] = dark ? ["#141a26", "#090c13", "#0d1119"] : ["#d5d9df", "#aeb5c0", "#d9dad9"];
  const dome = add(new THREE.SphereGeometry(30, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) } },
    vertexShader: "varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 a,b,c; varying vec3 vP; void main(){ float y=vP.y; gl_FragColor=vec4(y>0.?mix(b,a,smoothstep(0.,.7,y)):mix(b,c,smoothstep(0.,-.5,y)),1.); }",
  }));
  dome.frustumCulled = false;
  /** A softbox: bright centre, falling off at the edges like diffusion cloth. */
  const box = (c: string, i: number, p: [number, number, number], w: number, h: number, soft = 0.35) => {
    const o = add(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c).multiplyScalar(i) }, s: { value: soft } },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform vec3 c; uniform float s; varying vec2 vUv; void main(){ vec2 e=smoothstep(0.,s,min(vUv,1.-vUv)); gl_FragColor=vec4(c,e.x*e.y); }",
    }));
    o.position.set(...p); o.lookAt(0, 0, 0);
  };
  if (dark) {
    box("#e9f0ff", 11, [-4, 9, -3], 10, 3);
    box("#f6f8ff", 7, [-9, 4, 5], 2, 8);
    box("#5b87ff", 9, [10, 2.5, -4], 2, 8);
    box("#6d55ff", 5, [-8, 1.5, -8], 5, 1.6);
    box("#c9d9ff", 3.4, [5, 6, 8], 8, 2);
  } else {
    box("#ffffff", 7.5, [-4, 9, 2], 10, 6);
    box("#ffffff", 4.2, [9, 4, 4], 3, 8);
    box("#fff6ea", 2.6, [-9, 3, 5], 2, 8);
    box("#cfdcff", 2.2, [2, 4, -10], 14, 3);
    box("#27303f", 1, [6, 1.2, 9], 12, 1.4, 0.2);
    box("#27303f", 1, [-10, 0.6, -3], 9, 1.6, 0.2);
    box("#39445a", 1, [3, 9.5, -5], 9, 1.2, 0.2);
  }
  const g = new THREE.PMREMGenerator(gl);
  const t = g.fromScene(s, 0.02).texture;
  g.dispose(); trash.forEach((x) => x.dispose());
  return t;
}

export function createTheme(gl: THREE.WebGLRenderer) {
  const env = [studio(gl, false), studio(gl, true)];
  const sync = () => { library.forEach((e) => e.paint()); shadowCatcher.opacity = lerp(0.2, 0.5); };
  sync();
  document.fonts?.load("600 48px 'Instrument Sans Variable'").then(redrawAtlas).catch(() => {});
  return {
    get mix() { return mix; },
    get env() { return env[mix > 0.5 ? 1 : 0]; },
    step(dt: number, still: boolean) {
      const to = getTheme() === "dark" ? 1 : 0;
      if (mix === to) return;
      mix = still || Math.abs(to - mix) < 0.004 ? to : THREE.MathUtils.damp(mix, to, 9, dt);
      sync();
    },
  };
}
export type ThemeState = ReturnType<typeof createTheme>;
