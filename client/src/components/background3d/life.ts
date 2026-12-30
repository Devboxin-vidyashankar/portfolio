import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { desks, parts, rand, walks } from "./layout";

/**
 * People and their workstations. Every walker shares one geometry and one draw call, as does every seated worker:
 * the shader swings the limbs and picks each person's skin, hair and clothes, so hundreds cost very little.
 */

/** What a vertex is made of. */
const SKIN = 0, SHIRT = 1, LEGS = 2, HAIR = 3, SHOE = 4;
/** How a vertex moves: nothing, a swinging leg, shin, arm, or a typing forearm. The sign gives the side. */
const STILL = 0, LEG = 1, SHIN = 2, ARM = 3, TYPE = 4;

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

function tag(g: THREE.BufferGeometry, part: number, move = STILL, side = 0, pivot = 0) {
  const n = g.attributes.position.count;
  const fill = (v: number) => new THREE.BufferAttribute(new Float32Array(n).fill(v), 1);
  g.deleteAttribute("uv");
  g.setAttribute("aPart", fill(part)); g.setAttribute("aMove", fill(move)); g.setAttribute("aSide", fill(side)); g.setAttribute("aPivot", fill(pivot));
  return g;
}
/** A tapered, round-ended limb between two points. */
function limb(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, seg: number) {
  const dir = a.clone().sub(b), len = dir.length();
  const profile = [new THREE.Vector2(0.001, -rb * 0.8), new THREE.Vector2(rb, 0), new THREE.Vector2((ra + rb) / 2 * 1.06, len / 2), new THREE.Vector2(ra, len), new THREE.Vector2(0.001, len + ra * 0.8)];
  const g = new THREE.LatheGeometry(profile, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  return g.translate(b.x, b.y, b.z);
}
const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, seg = 12) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.75)).scale(sx, sy, sz).translate(x, y, z);

/** A person 1.75 m tall, facing +z. Seated, the hips are on a chair and the hands on a keyboard. */
function person(seated: boolean, seg: number) {
  const list: THREE.BufferGeometry[] = [];
  const hip = seated ? 0.56 : 0.92, top = hip + 0.55;
  list.push(tag(limb(V(0, top, 0), V(0, hip + 0.06, 0), 0.19, 0.135, seg + 4).scale(1, 1, 0.66), SHIRT));
  list.push(tag(ball(0.15, 0, hip + 0.02, 0, 1, 0.75, 0.75), LEGS));
  list.push(tag(limb(V(0, top + 0.17, 0), V(0, top + 0.02, 0), 0.05, 0.058, seg), SKIN));
  list.push(tag(ball(0.11, 0, top + 0.27, 0.008, 0.95, 1.14, 1, seg + 6), SKIN));
  list.push(tag(ball(0.118, 0, top + 0.305, -0.022, 1, 1.02, 1.04, seg + 4), HAIR));
  list.push(tag(ball(0.018, 0, top + 0.25, 0.115, 0.8, 1, 1, 6), SKIN));
  for (const s of [-1, 1]) {
    const knee = seated ? V(s * 0.11, hip, 0.42) : V(s * 0.1, 0.5, 0);
    const foot = seated ? V(s * 0.12, 0.08, 0.46) : V(s * 0.1, 0.08, 0);
    list.push(tag(limb(V(s * 0.095, hip, 0), knee, 0.092, 0.062, seg), LEGS, seated ? STILL : LEG, s, hip));
    list.push(tag(limb(knee, foot, 0.064, 0.046, seg), LEGS, seated ? STILL : SHIN, s, hip));
    list.push(tag(ball(0.055, foot.x, 0.045, foot.z + 0.05, 1, 0.75, 2), SHOE, seated ? STILL : SHIN, s, hip));
    const shoulder = V(s * 0.21, top - 0.04, 0);
    const elbow = seated ? V(s * 0.25, top - 0.3, 0.07) : V(s * 0.25, top - 0.32, -0.01);
    const hand = seated ? V(s * 0.13, 0.8, 0.36) : V(s * 0.27, top - 0.6, 0.03);
    const move = seated ? STILL : ARM;
    list.push(tag(limb(shoulder, elbow, 0.062, 0.044, seg), SHIRT, move, s, top - 0.04));
    list.push(tag(limb(elbow, hand, 0.043, 0.031, seg), SKIN, seated ? TYPE : ARM, s, top - 0.04));
    list.push(tag(ball(0.036, hand.x, hand.y - (seated ? 0 : 0.04), hand.z + (seated ? 0.04 : 0), 0.85, seated ? 0.6 : 1.3, seated ? 1.4 : 0.9, 8), SKIN, seated ? TYPE : ARM, s, top - 0.04));
  }
  const out = mergeGeometries(list)!;
  list.forEach((g) => g.dispose());
  return out;
}

function peopleMaterial(uniforms: { uTime: { value: number }; uMix: { value: number } }, walking: boolean) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.68, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aPart,aMove,aSide,aPivot; attribute vec3 aShirt,aLegs,aSkin,aHair; attribute float aPhase;
        uniform float uTime; varying vec3 vTone;
        vec2 turn(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vTone = aPart<.5?aSkin : aPart<1.5?aShirt : aPart<2.5?aLegs : aPart<3.5?aHair : vec3(.02);
        float step_=uTime*5.6+aPhase;
        ${walking ? `
        float swing=sin(step_)*.52*aSide;
        if(aMove>1.5 && aMove<2.5){ float bend=max(0.,sin(step_+1.6+(aSide>0.?0.:3.1416)))*.8;
          transformed.yz=turn(transformed.yz-vec2(.5,0.),bend)+vec2(.5,0.); }
        if(aMove>.5 && aMove<2.5) transformed.yz=turn(transformed.yz-vec2(aPivot,0.),swing)+vec2(aPivot,0.);
        if(aMove>2.5) transformed.yz=turn(transformed.yz-vec2(aPivot,0.),-swing*.7)+vec2(aPivot,0.);
        transformed.y+=abs(cos(step_))*.028;` : `
        if(aMove>3.5) transformed.y+=sin(uTime*11.+aPhase*3.+aSide*1.7)*.012*step(.2,transformed.z);
        if(aPart<.5 && transformed.y>1.2) transformed.x+=sin(uTime*.5+aPhase)*.015;`}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTone; uniform float uMix;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=vTone;")
      /* A little light of their own, as from the screens and ceiling around them. */
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vTone*mix(.05,.5,uMix);");
  };
  m.customProgramCacheKey = () => `people${walking}`;
  return m;
}

const SKINS = ["#e8b996", "#c98f68", "#a86f4c", "#7b4b32", "#dca67f"], HAIRS = ["#14100d", "#2a1c14", "#4a3220", "#0d0d10", "#6b6b70"];
const SHIRTS = ["#f0f1f3", "#2f4d8a", "#1d2634", "#8aa7d0", "#9b3b36", "#3f6b5a", "#c9b79a", "#565d6b"], TROUSERS = ["#1b2233", "#2b2f38", "#4a4f5a", "#6b5b45", "#111318"];

function dress(g: THREE.BufferGeometry, n: number) {
  const col = (list: string[]) => {
    const a = new Float32Array(n * 3), c = new THREE.Color();
    for (let i = 0; i < n; i++) c.set(list[Math.floor(rand() * list.length)]).toArray(a, i * 3);
    return new THREE.InstancedBufferAttribute(a, 3);
  };
  g.setAttribute("aSkin", col(SKINS)); g.setAttribute("aHair", col(HAIRS)); g.setAttribute("aShirt", col(SHIRTS)); g.setAttribute("aLegs", col(TROUSERS));
  g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, () => rand() * 40), 1));
}

/** Desk, monitor, keyboard and chair as one mesh; the screen is marked so that it glows. */
function workstation() {
  const list: THREE.BufferGeometry[] = [];
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, hex: string, screen = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed(), n = g.attributes.position.count, c = new THREE.Color(hex);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    g.deleteAttribute("uv");
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aScreen", new THREE.BufferAttribute(new Float32Array(n).fill(screen), 1));
    list.push(g);
  };
  add(1.5, 0.05, 0.72, 0, 0.74, 0.55, "#d9d2c6");
  for (const x of [-0.7, 0.7]) add(0.05, 0.72, 0.64, x, 0.36, 0.55, "#4a4f5a");
  add(0.68, 0.42, 0.035, 0, 1.13, 0.76, "#15181f");
  add(0.63, 0.37, 0.006, 0, 1.13, 0.737, "#9fc4ff", 1);
  add(0.06, 0.2, 0.05, 0, 0.86, 0.78, "#8a909c"); add(0.26, 0.015, 0.18, 0, 0.775, 0.76, "#8a909c");
  add(0.42, 0.02, 0.15, 0, 0.775, 0.38, "#2a2f39");
  add(0.5, 0.07, 0.48, 0, 0.45, -0.02, "#252a35"); add(0.46, 0.55, 0.07, 0, 0.82, -0.27, "#252a35");
  add(0.07, 0.4, 0.07, 0, 0.23, -0.02, "#8a909c"); add(0.5, 0.04, 0.07, 0, 0.04, -0.02, "#8a909c"); add(0.07, 0.04, 0.5, 0, 0.04, -0.02, "#8a909c");
  const out = mergeGeometries(list)!;
  list.forEach((g) => g.dispose());
  return out;
}

/** A soft dark patch where something meets the ground. */
function contactMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    vertexShader: `varying vec2 vUv;
      #include <fog_pars_vertex>
      void main(){ vUv=uv; vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 vUv;
      #include <fog_pars_fragment>
      void main(){ vec2 p=abs(vUv-.5)*2.; float d=length(max(p-.45,0.))/.55; float a=(1.-smoothstep(0.,1.,d))*.42;
        gl_FragColor=vec4(.02,.03,.06,a);
        #include <fog_fragment>
      }`,
  });
}

export function createLife(small: boolean) {
  const group = new THREE.Group();
  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x; };
  const uniforms = { uTime: { value: 0 }, uMix: { value: 0 } };
  const seg = small ? 5 : 7;
  const o = new THREE.Object3D();
  const set = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, ry: number, sx = 1, sy = 1, sz = 1) => {
    o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  };
  const make = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
    const mesh = keep(new THREE.InstancedMesh(g, m, n));
    group.add(mesh);
    return mesh;
  };
  /* Phones keep every other person and desk. */
  const atDesks = desks.filter((_, i) => !small || i % 2 === 0), about = walks.filter((_, i) => !small || i % 2 === 0);
  const seatedFolk = atDesks.filter((d) => d.taken);

  const stations = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }));
  stations.onBeforeCompile = (s) => {
    s.uniforms.uMix = uniforms.uMix;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aScreen; varying float vScreen;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvScreen=aScreen;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vScreen; uniform float uMix;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*(vScreen*mix(.7,1.9,uMix)+.03+.32*uMix);");
  };
  /* Desks and the people at them are split by stretch of the route, so only the offices in view are drawn. */
  const byZone = <T extends { z: number }>(list: T[]) => {
    const zones = new Map<number, T[]>();
    for (const x of list) { const k = Math.floor(x.z / 110), l = zones.get(k); if (l) l.push(x); else zones.set(k, [x]); }
    return [...zones.values()];
  };
  const place = (g: THREE.BufferGeometry, m: THREE.Material, list: typeof desks) => {
    const mesh = make(g, m, list.length);
    list.forEach((d, i) => set(mesh, i, d.x, d.y, d.z, d.ry));
    mesh.computeBoundingSphere();
  };
  const station = keep(workstation()), sitter = person(true, seg), seatedLook = keep(peopleMaterial(uniforms, false));
  for (const list of byZone(atDesks)) place(station, stations, list);
  for (const list of byZone(seatedFolk)) {
    const g = keep(sitter.clone());
    dress(g, list.length);
    place(g, seatedLook, list);
  }
  sitter.dispose();

  const standing = keep(person(false, seg));
  dress(standing, about.length);
  const walkers = make(standing, keep(peopleMaterial(uniforms, true)), about.length);
  walkers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  walkers.frustumCulled = false;

  /* Contact shadows: buildings and trees first, then desks, then walkers, who take theirs with them. */
  const grounded = parts.filter((p) => (p.shape === "box" || p.shape === "cyl") && p.y - p.sy / 2 < 0.2 && p.sy > 1.5 && p.m !== "glow");
  const trees = parts.filter((p) => p.shape === "tree");
  const fixed = grounded.length + trees.length + atDesks.length;
  const flat = keep(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const contacts = make(flat, keep(contactMaterial()), fixed + about.length);
  contacts.frustumCulled = false;
  grounded.forEach((p, i) => set(contacts, i, p.x, 0.14, p.z, p.ry ?? 0, p.sx * 1.45 + 1, 1, p.sz * 1.45 + 1));
  trees.forEach((p, i) => set(contacts, grounded.length + i, p.x, 0.15, p.z, 0, p.sx * 1.3, 1, p.sz * 1.3));
  atDesks.forEach((d, i) => set(contacts, grounded.length + trees.length + i, d.x + Math.sin(d.ry) * 0.3, d.y + 0.012, d.z + Math.cos(d.ry) * 0.3, d.ry, 2.1, 1, 2));

  function step(t: number) {
    uniforms.uTime.value = t;
    about.forEach((w, i) => {
      const dx = w.x1 - w.x0, dz = w.z1 - w.z0, len = Math.hypot(dx, dz) || 1;
      const at = (t * w.speed + w.phase) % (len * 2), back = at > len, f = (back ? len * 2 - at : at) / len;
      const x = w.x0 + dx * f, z = w.z0 + dz * f;
      set(walkers, i, x, w.y, z, Math.atan2(dx, dz) + (back ? Math.PI : 0));
      set(contacts, fixed + i, x, w.y + 0.16, z, 0, 0.95, 1, 0.95);
    });
    walkers.instanceMatrix.needsUpdate = true;
    contacts.instanceMatrix.needsUpdate = true;
  }
  step(0);

  return {
    group, step,
    theme(mix: number) { uniforms.uMix.value = mix; },
    dispose() { trash.forEach((x) => x.dispose()); },
  };
}
