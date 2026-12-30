import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useMedia, useReducedMotion } from "@/hooks/useMedia";
import { onTheme } from "@/hooks/useTheme";
import { cover, demand, kick, stages, type StageEntry } from "./store";
import { clock, StageContext, type Runtime } from "./runtime";
import { createTheme, setTime, shadowCatcher, themeMix, type ThemeState } from "./materials";
import { createBackground } from "@/components/background3d/background";
import { resolveScene } from "./scenes";

const FOV = 26;
const damp = THREE.MathUtils.damp;
const _v = new THREE.Vector3();
const _look = new THREE.Vector3();
const pointer = { x: 0, y: 0 };

const KEY = [new THREE.Color("#fff8ef"), new THREE.Color("#d4e0ff")];

/** Turns a camera description into a position that keeps w x h in frame, and moves smoothly between descriptions. */
function aim(rt: Runtime, dt: number) {
  const { view, entry, camera, rect, eased } = rt;
  const aspect = rect.width / rect.height;
  const o = entry.orbit;
  const [lx, ly, lz] = view.look ?? [0, 0, 0], [sx, sy] = view.shift ?? [0, 0];
  const goal = { az: view.az, pol: view.pol, w: view.w, h: view.h, x: lx, y: ly, z: lz, sx, sy };
  if (!rt.now || clock.still) rt.now = goal;
  else for (const k of Object.keys(goal) as (keyof typeof goal)[]) rt.now[k] = damp(rt.now[k], goal[k], 3.4, dt);
  const n = rt.now;
  if (clock.still) { eased.az = o.az; eased.pol = o.pol; eased.zoom = o.zoom; rt.pointer.set(0, 0); } else {
    eased.az = damp(eased.az, o.az, 7, dt); eased.pol = damp(eased.pol, o.pol, 7, dt); eased.zoom = damp(eased.zoom, o.zoom, 7, dt);
    rt.pointer.x = damp(rt.pointer.x, THREE.MathUtils.clamp((pointer.x - rect.left - rect.width / 2) / window.innerWidth, -1, 1), 3, dt);
    rt.pointer.y = damp(rt.pointer.y, THREE.MathUtils.clamp((pointer.y - rect.top - rect.height / 2) / window.innerHeight, -1, 1), 3, dt);
  }
  const p = clock.still ? 0 : THREE.MathUtils.clamp(rt.progress, -1, 1);
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const dist = Math.max(n.h / 2 / tan, n.w / 2 / (tan * aspect)) * 1.08 * (1 + Math.abs(p) * 0.06) / eased.zoom;
  const az = n.az + eased.az + rt.pointer.x * 0.2 + p * (view.sweep ?? 0.3) + Math.sin(clock.t * 0.16) * (view.drift ?? 0.05);
  const pol = THREE.MathUtils.clamp(n.pol + eased.pol - rt.pointer.y * 0.1 - p * 0.08, 0.2, 1.52);
  _look.set(n.x, n.y, n.z);
  camera.position.set(Math.sin(az) * Math.sin(pol), Math.cos(pol), Math.cos(az) * Math.sin(pol)).multiplyScalar(dist).add(_look);
  camera.lookAt(_look);
  camera.aspect = aspect;
  // Also refreshes the projection matrix.
  camera.setViewOffset(rect.width, rect.height, -n.sx * rect.width, n.sy * rect.height, rect.width, rect.height);

  const k = themeMix(), key = rt.key, { sky, rim, side } = rt.fill;
  if (!key || !sky || !rim || !side) return;
  const reach = view.reach ?? Math.max(n.w, n.h) * 0.62;
  key.position.set(n.x - reach * 0.75 + rt.pointer.x * 2, n.y + reach * 1.7, n.z + reach * 0.7);
  key.target.position.copy(_look); key.target.updateMatrixWorld();
  key.color.lerpColors(KEY[0], KEY[1], k); key.intensity = 2.5 + 0.5 * k;
  const c = key.shadow.camera;
  if (Math.abs(c.right - reach) > 0.02) { c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 0.1; c.far = reach * 4.2; c.updateProjectionMatrix(); }
  sky.intensity = 0.42 - 0.16 * k;
  rim.position.set(n.x + reach, n.y + reach * 0.7, n.z - reach * 1.4); rim.intensity = 0.35 + 2.6 * k;
  side.position.set(n.x - reach * 1.4, n.y + reach * 0.25, n.z - reach * 0.7); side.intensity = 0.8 * k;
}

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickAt(rt: Runtime, x: number, y: number): string | null {
  const r = rt.entry.el.getBoundingClientRect();
  ray.setFromCamera(ndc.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), rt.camera);
  for (const hit of ray.intersectObjects(rt.scene.children, true)) {
    const at = hit.object.userData.pickAt as ((i: number) => string | null) | undefined;
    if (at && hit.instanceId !== undefined) return at(hit.instanceId);
    for (let o: THREE.Object3D | null = hit.object; o; o = o.parent) if (o.userData.pick) return o.userData.pick as string;
  }
  return null;
}

/** One stage: its own Three.js scene and camera, drawn by the shared renderer. */
function StageRoot({ entry, all, small }: { entry: StageEntry; all: Set<Runtime>; small: boolean }) {
  const rt = useMemo<Runtime>(() => ({
    entry, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(FOV, 1, 0.5, 120), key: null, fill: { sky: null, rim: null, side: null }, visible: false,
    rect: { left: 0, top: 0, width: 1, height: 1 }, progress: 1, pointer: new THREE.Vector2(), anchors: new Map(),
    view: { az: 0, pol: 1.2, w: 5, h: 5 }, eased: { az: 0, pol: 0, zoom: 1 }, now: null, age: 0,
  }), [entry]);
  const { C, view: spec } = resolveScene(entry.scene);
  const view = typeof spec === "function" ? spec(entry.props) : spec;
  const invalidate = useRef(false);

  useLayoutEffect(() => { all.add(rt); return () => { all.delete(rt); }; }, [all, rt]);
  useLayoutEffect(() => { rt.view = view; });

  // Picking happens on the page element, because the canvas sits behind the page.
  useEffect(() => {
    const el = entry.el;
    let down: [number, number] | null = null, hover: string | null = null, queued = 0, raf = 0;
    const at = (e: PointerEvent) => ((e.target as HTMLElement).closest("button,a") ? null : pickAt(rt, e.clientX, e.clientY));
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => {
      if (!entry.onPick || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const id = at(e);
      if (id) entry.onPick(id);
    };
    const onMove = (e: PointerEvent) => {
      if ((!entry.onPick && !entry.onHover) || e.pointerType === "touch" || queued) return;
      queued = 1;
      raf = requestAnimationFrame(() => {
        queued = 0;
        const id = at(e);
        if (id === hover) return;
        hover = id;
        el.style.cursor = id && entry.onPick ? "pointer" : "";
        entry.onHover?.(id);
      });
    };
    const onLeave = () => { if (hover) { hover = null; entry.onHover?.(null); } };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
    };
  }, [entry, rt]);

  useEffect(() => { invalidate.current = true; kick(); });
  const floor = view.floor;
  return createPortal(
    <StageContext.Provider value={rt}>
      <hemisphereLight ref={(l) => { rt.fill.sky = l; }} args={["#ffffff", "#aab4c6", 0.4]} />
      <directionalLight ref={(l) => { rt.key = l; }} intensity={2.4} castShadow shadow-mapSize={small ? 1024 : 2048} shadow-radius={small ? 4 : 7} shadow-bias={-0.0004} shadow-normalBias={0.025} />
      <directionalLight ref={(l) => { rt.fill.rim = l; }} color="#8fb0ff" />
      <directionalLight ref={(l) => { rt.fill.side = l; }} color="#7b62ff" />
      {floor !== undefined && <mesh receiveShadow rotation-x={-Math.PI / 2} position-y={floor} material={shadowCatcher} raycast={() => null}><planeGeometry args={[60, 60]} /></mesh>}
      <C {...entry.props} />
    </StageContext.Provider>,
    rt.scene,
    { camera: rt.camera },
  );
}

/**
 * Keeps motion smooth on modest GPUs without ever lowering the resolution, so nothing turns soft. Judges the median of
 * 90 frames. Slow frames first cost the campus its shadows and particles; if that is not enough, the scenes stop moving
 * and are drawn on demand.
 */
function Governor({ onLighten, onGiveUp }: { onLighten: () => void; onGiveUp: () => void }) {
  const s = useRef({ frames: [] as number[], light: false, bad: 0 });
  useFrame((_, dt) => {
    const g = s.current;
    if (g.frames.push(dt) < 90) return;
    const mid = g.frames.sort((a, b) => a - b)[45];
    g.frames = [];
    if (mid <= 1 / 38) g.bad = 0;
    else if (!g.light) { g.light = true; onLighten(); }
    else if (mid > 1 / 22 && ++g.bad >= 3) onGiveUp();
  });
  return null;
}

/** Runs first in each frame: layout reads, time, cameras. */
function Conductor({ all, theme, still }: { all: Set<Runtime>; theme: ThemeState; still: boolean }) {
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    clock.still = still;
    clock.dt = dt;
    if (!still) clock.t += dt;
    setTime(clock.t);
    theme.step(dt, still);
    const vh = window.innerHeight;
    for (const rt of all) {
      const r = rt.entry.el.getBoundingClientRect();
      rt.rect = r;
      rt.visible = r.bottom > 0 && r.top < vh && r.width > 1 && r.height > 1;
      rt.progress = (r.top + r.height / 2 - vh / 2) / vh;
    }
    for (const rt of all) if (rt.visible) { rt.age += dt; aim(rt, dt); }
  }, -2);
  return null;
}

/** Runs last: the background, then each visible stage in its own part of the canvas, then the page labels. */
function Painter({ all, theme, still, small, touch, slow }: { all: Set<Runtime>; theme: ThemeState; still: boolean; small: boolean; touch: boolean; slow: boolean }) {
  const { gl, size } = useThree();
  const background = useRef<ReturnType<typeof createBackground> | null>(null);
  const lean = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const b = (background.current = createBackground(gl, small));
    kick(2000);
    return () => { b.dispose(); background.current = null; };
  }, [gl, small]);
  useEffect(() => { if (slow) background.current?.lighten(); }, [slow, small]);
  const first = useRef(true);
  const labels = useRef(new WeakMap<Runtime, NodeListOf<HTMLElement>>());
  useEffect(() => () => { document.documentElement.dataset.gl = ""; }, []);
  useFrame(() => {
    if (still && performance.now() > demand.until) return;
    // On touch screens the canvas scrolls with the page between frames, so models do not lag behind the text.
    if (touch) (gl.domElement.parentElement!.parentElement as HTMLElement).style.transform = `translate3d(0,${window.scrollY}px,0)`;
    gl.autoClear = false;
    gl.setScissorTest(false);
    gl.setViewport(0, 0, size.width, size.height);
    gl.clear();
    const l = lean.current;
    l.x = damp(l.x, pointer.x / window.innerWidth - 0.5, 2, clock.dt); l.y = damp(l.y, pointer.y / window.innerHeight - 0.5, 2, clock.dt);
    if (!(import.meta.env.DEV && location.search === "?stills")) background.current?.draw(clock.dt, clock.t, theme.mix, still, size.width, size.height, touch ? 0 : l.x, touch ? 0 : l.y);
    gl.setScissorTest(true);
    for (const rt of all) {
      if (!rt.visible) continue;
      const { left, top, width, height } = rt.rect;
      const y = size.height - top - height;
      gl.setViewport(left, y, width, height);
      gl.setScissor(left, y, width, height);
      gl.clearDepth();
      rt.scene.environment = theme.env;
      gl.render(rt.scene, rt.camera);

      let els = labels.current.get(rt);
      if (!els || still || els.length !== rt.entry.el.querySelectorAll("[data-node]").length) labels.current.set(rt, (els = rt.entry.el.querySelectorAll<HTMLElement>("[data-node]")));
      els.forEach((el) => {
        const a = rt.anchors.get(el.dataset.node!);
        if (!a) { el.style.visibility = "hidden"; return; }
        if (el.dataset.lead === undefined) { el.dataset.lead = String(a.userData.lead ?? ""); el.dataset.side = String(!!a.userData.side); if (a.userData.lead) el.style.setProperty("--lead", `${a.userData.lead}rem`); }
        a.getWorldPosition(_v).project(rt.camera);
        el.style.visibility = "visible";
        el.style.transform = `translate(-50%,-50%) translate3d(${((_v.x + 1) / 2 * width).toFixed(1)}px,${((1 - _v.y) / 2 * height).toFixed(1)}px,0)`;
      });
    }
    gl.setScissorTest(false);
    if (first.current) { first.current = false; document.documentElement.dataset.gl = "on"; }
  }, 1);
  return null;
}

function Scenes({ still, small, touch, slow }: { still: boolean; small: boolean; touch: boolean; slow: boolean }) {
  const gl = useThree((s) => s.gl);
  const theme = useMemo(() => createTheme(gl), [gl]);
  const list = useSyncExternalStore(stages.subscribe, stages.get);
  const all = useMemo(() => new Set<Runtime>(), []);
  // Development only: lets scripts/renders export a scene for Blender.
  if (import.meta.env.DEV) (window as unknown as { __stages: Set<Runtime> }).__stages = all;
  return (
    <>
      <Conductor all={all} theme={theme} still={still} />
      {list.map((e) => e.near && <StageRoot key={e.id} entry={e} all={all} small={small} />)}
      <Painter all={all} theme={theme} still={still} small={small} touch={touch} slow={slow} />
    </>
  );
}

export default function World() {
  const small = useMedia("(max-width: 1023px)");
  const touch = useMedia("(pointer: coarse)");
  const reduced = useReducedMotion();
  const [slow, setSlow] = useState(false);
  const [light, setLight] = useState(false);
  /* The screen's own resolution, up to 2x. */
  const dpr = Math.min(window.devicePixelRatio, 2);
  const still = reduced || slow;
  const covered = useSyncExternalStore(cover.subscribe, cover.get);

  useEffect(() => {
    pointer.x = window.innerWidth * 0.6; pointer.y = window.innerHeight * 0.45;
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") { pointer.x = e.clientX; pointer.y = e.clientY; } };
    const wake = () => kick();
    const off = onTheme(wake);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    kick(3000);
    return () => { off(); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, []);

  return (
    <div className={touch ? "absolute inset-x-0 top-0 h-lvh" : "fixed inset-x-0 top-0 h-lvh"}>
      <Canvas
        dpr={dpr}
        frameloop={covered ? "never" : "always"}
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ position: [0, 0, 5], fov: 40, near: 0.1, far: 10 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false, toneMapping: THREE.NeutralToneMapping }}
        resize={{ scroll: false }}
        style={{ pointerEvents: "none" }}
      >
        {!still && !covered && <Governor onLighten={() => setLight(true)} onGiveUp={() => { setSlow(true); kick(3000); }} />}
        <Scenes still={still} small={small} touch={touch} slow={slow || light} />
      </Canvas>
    </div>
  );
}
