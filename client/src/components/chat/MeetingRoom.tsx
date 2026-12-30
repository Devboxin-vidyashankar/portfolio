import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useMedia";
import { useTheme } from "@/hooks/useTheme";

/**
 * The room the assistant is asked in: a conference hall in an IT park. A team sits around the table, the answer comes
 * up on the wall screen, and they turn to whoever is asking or to the screen.
 *
 * The camera looks straight ahead and is aimed only by shifting the lens, so the wall screen is always an upright
 * rectangle. The page lays real, readable HTML exactly over it (see `screen`).
 */
export type Mood = "idle" | "listening" | "thinking" | "answering";
export interface Box { left: number; top: number; width: number; height: number }

const WALL = -5, EYE = 2.6, CAM_Z = 12, DIST = CAM_Z - WALL;
/** The wall screen's height and lower edge, in metres. Its width follows the box the page gives it. */
const SH = 3.9, SY = 1.75;

const LOOK = {
  light: { bg: "#dfe4ec", wall: "#eef0f3", floor: "#b9c0cc", table: "#c79a6b", frame: "#1b2230", chair: "#2a3140", sky: "#8fc3ff", tower: "#8fb2dd", lamp: "#ffffff", amb: 1.5, key: 1.6 },
  dark: { bg: "#070a12", wall: "#1a2030", floor: "#10141f", table: "#5a4130", frame: "#05070c", chair: "#161b27", sky: "#0a1330", tower: "#1c2a4a", lamp: "#9db8ff", amb: 0.55, key: 0.9 },
};
type Look = (typeof LOOK)["light"];

/** A drawing on a canvas, used as a texture. */
function useDrawing(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, key: string) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
    // Redrawn only when the key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Places the camera so that the wall screen lands exactly on the box. */
function Lens({ screen }: { screen: Box }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const ppu = screen.height / SH, f = ppu * DIST, near = 0.5;
    const cx = screen.left + screen.width / 2, cy = screen.top + (SY + SH - EYE) * ppu;
    camera.position.set(0, EYE, CAM_Z);
    camera.rotation.set(0, 0, 0);
    camera.updateMatrixWorld();
    camera.projectionMatrix.makePerspective((-cx * near) / f, ((size.width - cx) * near) / f, (cy * near) / f, (-(size.height - cy) * near) / f, near, 80);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    invalidate();
  }, [camera, size, screen, invalidate]);
  return null;
}

const SKIN = ["#e8b996", "#c98f68", "#a86f4c", "#8a5a3f", "#dca67f"];
const HAIR = ["#14100d", "#2a1c14", "#3b2a1c", "#0d0d10"];
const SHIRT = ["#f0f1f3", "#2f4d8a", "#8aa7d0", "#9b3b36", "#3f6b5a", "#c9b79a", "#565d6b", "#1d2634"];

const Mat = ({ c, r = 0.65, glow }: { c: string; r?: number; glow?: number }) => <meshStandardMaterial color={c} roughness={r} emissive={glow ? c : "#000000"} emissiveIntensity={glow ?? 0} />;
const Block = ({ s, p, c, glow, r }: { s: [number, number, number]; p: [number, number, number]; c: string; glow?: number; r?: number }) => <mesh position={p}><boxGeometry args={s} /><Mat c={c} glow={glow} r={r} /></mesh>;
const Limb = ({ from, to, r, c }: { from: [number, number, number]; to: [number, number, number]; r: number; c: string }) => {
  const { mid, q, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
    return { len: d.length(), mid: a.add(b).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [from, to]);
  return <mesh position={mid} quaternion={q}><capsuleGeometry args={[r, len, 4, 10]} /><Mat c={c} /></mesh>;
};

/** One colleague, facing +z in their own space. Heads and hands move; the rest keeps still. */
function Person({ at, face, i, mood, asker, seated = true, look, chair }: { at: [number, number]; face: number; i: number; mood: Mood; asker: [number, number]; seated?: boolean; look: Look; chair?: boolean }) {
  const head = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), hands = useRef<THREE.Group>(null);
  const me = Math.hypot(at[0] - asker[0], at[1] - asker[1]) < 0.1;
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + i * 2.3;
    // Watch the screen while it answers, the asker while the question is put, and each other otherwise.
    const target = mood === "answering" || mood === "thinking" || me ? [0, WALL] : mood === "listening" ? asker : [Math.sin(t * 0.23) * 2, Math.cos(t * 0.17) * 3 - 1];
    let yaw = Math.atan2(target[0]! - at[0], target[1]! - at[1]) - face;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    head.current!.rotation.y = THREE.MathUtils.damp(head.current!.rotation.y, THREE.MathUtils.clamp(yaw, -1.25, 1.25), 4, dt);
    head.current!.rotation.x = mood === "answering" && i % 3 === 0 ? Math.sin(t * 3.2) * 0.07 : 0;
    body.current!.scale.y = 1 + Math.sin(t * 1.4) * 0.006;
    if (hands.current) hands.current.position.y = me && (mood === "listening" || mood === "thinking") ? Math.abs(Math.sin(t * 11)) * 0.035 : 0;
  });
  const skin = SKIN[i % SKIN.length]!, hair = HAIR[(i * 3) % HAIR.length]!, shirt = SHIRT[(i * 5 + 1) % SHIRT.length]!;
  const hip = seated ? 0.58 : 0.95, top = hip + 0.6;
  return (
    <group position={[at[0], 0, at[1]]} rotation-y={face}>
      {chair && <><Block s={[0.56, 0.09, 0.52]} p={[0, 0.47, -0.04]} c={look.chair} /><Block s={[0.52, 0.7, 0.08]} p={[0, 0.9, -0.31]} c={look.chair} /><Block s={[0.08, 0.42, 0.08]} p={[0, 0.22, -0.04]} c="#8a909c" /></>}
      <group ref={body}>
        <mesh position={[0, (hip + top) / 2 + 0.02, 0]} scale={[1, 1, 0.65]}><capsuleGeometry args={[0.2, 0.34, 4, 14]} /><Mat c={shirt} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Limb from={[s * 0.11, hip, 0]} to={seated ? [s * 0.12, hip, 0.42] : [s * 0.11, 0.52, 0]} r={0.085} c="#232a3a" />
            <Limb from={seated ? [s * 0.12, hip, 0.42] : [s * 0.11, 0.52, 0]} to={seated ? [s * 0.12, 0.08, 0.46] : [s * 0.11, 0.08, 0]} r={0.065} c="#232a3a" />
            <Limb from={[s * 0.24, top - 0.08, 0]} to={[s * 0.3, top - 0.36, seated ? 0.1 : 0]} r={0.06} c={shirt} />
          </group>
        ))}
        <group ref={hands}>
          {[-1, 1].map((s) => <Limb key={s} from={[s * 0.3, top - 0.36, seated ? 0.1 : 0]} to={seated ? [s * 0.14, 0.86, 0.45] : [s * 0.3, top - 0.66, 0.05]} r={0.042} c={skin} />)}
        </group>
      </group>
      <group ref={head} position={[0, top + 0.24, 0]}>
        <mesh scale={[0.95, 1.12, 1]}><sphereGeometry args={[0.14, 20, 16]} /><Mat c={skin} /></mesh>
        <mesh position={[0, 0.045, -0.028]} scale={[1.02, 1, 1.05]}><sphereGeometry args={[0.147, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><Mat c={hair} r={0.9} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.048, 0.005, 0.128]}><sphereGeometry args={[0.014, 8, 8]} /><Mat c="#15181f" /></mesh>)}
      </group>
    </group>
  );
}

/** A small diagram standing over the table: the path a question takes, with signals running along it. */
const NODES: [number, number, number][] = [[-0.75, 1.02, 0.9], [-0.2, 1.3, -0.3], [0.55, 1.1, -1.3], [0, 1.42, -2.4]];
const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [1, 3]];
function TableDiagram({ mood }: { mood: Mood }) {
  const dots = useRef<THREE.Group>(null), nodes = useRef<THREE.Group>(null), t = useRef(0);
  const lines = useMemo(() => new THREE.BufferGeometry().setFromPoints(LINKS.flatMap(([a, b]) => [new THREE.Vector3(...NODES[a]!), new THREE.Vector3(...NODES[b]!)])), []);
  useEffect(() => () => lines.dispose(), [lines]);
  useFrame((_, dt) => {
    t.current += dt * (mood === "idle" ? 0.25 : 1.1);
    dots.current!.children.forEach((d, i) => {
      const [a, b] = LINKS[i]!;
      d.position.set(...NODES[a]!).lerp(new THREE.Vector3(...NODES[b]!), (t.current + i * 0.27) % 1);
    });
    nodes.current!.children.forEach((n, i) => { n.rotation.y = t.current + i; });
  });
  return (
    <group>
      <lineSegments geometry={lines}><lineBasicMaterial color="#3f7bff" /></lineSegments>
      <group ref={nodes}>{NODES.map((p, i) => <mesh key={i} position={p}><boxGeometry args={[0.17, 0.17, 0.17]} /><Mat c={i === 2 ? "#ff8a3d" : "#2a60f5"} glow={0.7} /></mesh>)}</group>
      <group ref={dots}>{LINKS.map((_, i) => <mesh key={i}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color="#7df0c0" /></mesh>)}</group>
    </group>
  );
}

/** The whiteboard: how an answer is made. */
function drawDiagram(g: CanvasRenderingContext2D) {
  g.fillStyle = "#fbfcff"; g.fillRect(0, 0, 512, 600);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#0b1630"; g.font = "600 34px sans-serif"; g.fillText("System architecture", 256, 46);
  const rows = [["React client", "#1f55f0"], ["Express API", "#0a7349"], ["Knowledge search", "#7b3fe4"], ["Groq LLM", "#d9651e"], ["Streamed answer", "#1f55f0"]] as const;
  rows.forEach(([name, colour], i) => {
    const y = 115 + i * 108;
    g.strokeStyle = colour; g.lineWidth = 5; g.beginPath(); g.roundRect(96, y - 32, 320, 64, 12); g.stroke();
    g.fillStyle = colour; g.font = "600 29px sans-serif"; g.fillText(name, 256, y);
    if (i < rows.length - 1) { g.fillStyle = "#586379"; g.fillRect(254, y + 34, 4, 30); g.beginPath(); g.moveTo(244, y + 62); g.lineTo(268, y + 62); g.lineTo(256, y + 76); g.fill(); }
  });
}
function drawTitle(g: CanvasRenderingContext2D) {
  g.fillStyle = "#0b1224"; g.fillRect(0, 0, 640, 360);
  g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = "600 62px sans-serif"; g.fillText("Vidya AI Agent", 320, 175);
  g.fillStyle = "#8fb1ff"; g.font = "30px sans-serif"; g.fillText("Ask me anything about Vidyashankar", 320, 232);
}
function drawWindows(g: CanvasRenderingContext2D) {
  g.fillStyle = "#c9d8ee"; g.fillRect(0, 0, 64, 256);
  for (let y = 4; y < 256; y += 14) for (let x = 4; x < 64; x += 14) { g.fillStyle = (x * 7 + y * 3) % 5 ? "#5f87bd" : "#ffe3a3"; g.fillRect(x, y, 10, 9); }
}

/** The back wall, the screen's frame, the diagram board, the window onto the park, floor and ceiling. */
function Hall({ sw, look, night }: { sw: number; look: Look; night: boolean }) {
  const board = useDrawing(512, 600, drawDiagram, "board");
  const title = useDrawing(640, 360, drawTitle, "title");
  const windows = useDrawing(64, 256, drawWindows, "windows");
  const half = sw / 2;
  // Window opening, to the right of the screen.
  const x0 = half + 0.55, x1 = half + 3.4, y0 = 1.4, y1 = 5.1;
  const Wall = ({ a, b, c, d }: { a: number; b: number; c: number; d: number }) => <Block s={[b - a, d - c, 0.1]} p={[(a + b) / 2, (c + d) / 2, WALL - 0.12]} c={look.wall} />;
  return (
    <group>
      <Wall a={-20} b={x0} c={0} d={7.5} />
      <Wall a={x1} b={20} c={0} d={7.5} />
      <Wall a={x0} b={x1} c={0} d={y0} />
      <Wall a={x0} b={x1} c={y1} d={7.5} />

      {/* The IT park outside: sky, then towers at two depths. */}
      <mesh position={[(x0 + x1) / 2 + 2, 4, WALL - 14]}><planeGeometry args={[24, 16]} /><meshBasicMaterial color={look.sky} /></mesh>
      {/* Placed by where they appear in the window: farther ones are pushed outwards to make up for perspective. */}
      {[[0.25, 3.1, 3], [0.85, 4.3, 8], [1.35, 2.5, 2], [1.85, 3.8, 6], [2.4, 3.2, 3], [2.8, 4.5, 9]].map(([dx, top, back], i) => {
        const k = (DIST + back!) / DIST, h = EYE + (top! - EYE) * k;
        return (
          <mesh key={i} position={[(x0 + dx!) * k, h / 2, WALL - back!]}>
            <boxGeometry args={[0.42 * k, h, 0.5]} />
            <meshStandardMaterial color={look.tower} map={windows} emissive="#ffffff" emissiveMap={windows} emissiveIntensity={night ? 0.55 : 0.08} />
          </mesh>
        );
      })}
      {[0.5, 1.15, 1.75, 2.55].map((dx) => <mesh key={dx} position={[x0 + dx, y0 + 0.15, WALL - 0.55]}><icosahedronGeometry args={[0.34, 1]} /><Mat c="#3d7a52" r={0.9} /></mesh>)}
      {[0, 1, 2].map((i) => <Block key={i} s={[0.06, y1 - y0, 0.06]} p={[x0 + ((x1 - x0) / 2) * i, (y0 + y1) / 2, WALL - 0.04]} c={look.frame} />)}
      <Block s={[x1 - x0, 0.07, 0.07]} p={[(x0 + x1) / 2, y0, WALL - 0.03]} c={look.frame} />
      <Block s={[x1 - x0, 0.07, 0.07]} p={[(x0 + x1) / 2, y1, WALL - 0.03]} c={look.frame} />

      {/* Diagram board, to the left. */}
      <Block s={[2.55, 2.99, 0.06]} p={[-half - 1.75, 3.35, WALL - 0.04]} c={look.frame} />
      <mesh position={[-half - 1.75, 3.35, WALL]}><planeGeometry args={[2.43, 2.85]} /><meshBasicMaterial map={board} color={night ? "#b9c3da" : "#ffffff"} toneMapped={false} /></mesh>

      <Block s={[sw + 0.22, SH + 0.22, 0.08]} p={[0, SY + SH / 2, WALL - 0.05]} c={look.frame} r={0.4} />
      <mesh position={[0, SY + SH / 2, WALL]}><planeGeometry args={[sw, SH]} /><meshBasicMaterial color="#0b1224" /></mesh>
      <mesh position={[0, SY + SH / 2, WALL + 0.005]}><planeGeometry args={[Math.min(sw, SH * 16 / 9), Math.min(sw, SH * 16 / 9) * 9 / 16]} /><meshBasicMaterial map={title} toneMapped={false} /></mesh>
      <Block s={[sw * 0.7, 0.05, 0.05]} p={[0, SY - 0.22, WALL]} c="#2a60f5" glow={1.4} />

      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 3]}><planeGeometry args={[40, 17]} /><Mat c={look.floor} r={0.8} /></mesh>
      <gridHelper args={[40, 40, "#8a93a6", "#8a93a6"]} position={[0, 0.005, 3]} material-transparent material-opacity={night ? 0.1 : 0.22} />
      {[-4.2, 0, 4.2].map((x) => <Block key={x} s={[1.8, 0.05, 0.18]} p={[x, 6.35, -3]} c={look.lamp} glow={1.2} />)}

      {/* Planters in the corners. */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (half + 2.4), 0, -3.4]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.28, 0.2, 0.6, 16]} /><Mat c={look.frame} /></mesh>
          {[[0, 0.9, 0, 0.38], [0.18, 1.18, 0.05, 0.24], [-0.16, 1.14, -0.05, 0.22]].map(([x, y, z, r], i) => <mesh key={i} position={[x!, y!, z!]}><icosahedronGeometry args={[r!, 1]} /><Mat c="#3d7a52" r={0.9} /></mesh>)}
        </group>
      ))}
    </group>
  );
}

const ASKER: [number, number] = [0.95, 2.75];
const SEATS = [-2.9, -1.6, -0.3, 1.0];

function Team({ mood, sw, look }: { mood: Mood; sw: number; look: Look }) {
  return (
    <group>
      {/* The table, with a laptop at every seat. */}
      <Block s={[2.9, 0.09, 5.7]} p={[0, 0.76, -0.6]} c={look.table} r={0.4} />
      {[-2.6, 1.4].map((z) => <Block key={z} s={[2.1, 0.72, 0.14]} p={[0, 0.36, z]} c={look.frame} />)}
      {SEATS.flatMap((z) => [-1, 1].map((s) => (
        <group key={`${s}${z}`} position={[s * 1.12, 0.815, z]} rotation-y={(-s * Math.PI) / 2}>
          <Block s={[0.44, 0.02, 0.3]} p={[0, 0, 0]} c="#8a909c" />
          <group position={[0, 0.13, 0.16]} rotation-x={0.25}><Block s={[0.44, 0.27, 0.015]} p={[0, 0, 0]} c="#171c28" /><Block s={[0.4, 0.23, 0.004]} p={[0, 0, -0.011]} c="#6f9dff" glow={0.9} /></group>
        </group>
      )))}
      {/* The laptop the question is typed on, turned toward the room's asker. */}
      <group position={[ASKER[0], 0.815, 1.95]}>
        <Block s={[0.56, 0.025, 0.38]} p={[0, 0, 0.05]} c="#8a909c" />
        <group position={[0, 0.17, -0.17]} rotation-x={-0.2}><Block s={[0.56, 0.34, 0.018]} p={[0, 0, 0]} c="#171c28" /><Block s={[0.51, 0.29, 0.004]} p={[0, 0, 0.012]} c={mood === "idle" ? "#6f9dff" : "#7df0c0"} glow={1} /></group>
      </group>

      {SEATS.flatMap((z, k) => [-1, 1].map((s) => <Person key={`${s}${z}`} i={k * 2 + (s > 0 ? 1 : 0)} at={[s * 1.95, z]} face={(-s * Math.PI) / 2} mood={mood} asker={ASKER} look={look} chair />))}
      <Person i={8} at={ASKER} face={Math.PI} mood={mood} asker={ASKER} look={look} chair />
      {/* The presenter, standing beside the screen. */}
      <Person i={9} at={[-sw / 2 - 0.75, -4.2]} face={0.5} mood={mood} asker={ASKER} look={look} seated={false} />
    </group>
  );
}

/** If the 3D cannot start, the conversation carries on over a plain wall. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function MeetingRoom({ screen, mood }: { screen: Box; mood: Mood }) {
  const night = useTheme() === "dark";
  const still = useReducedMotion();
  const look = night ? LOOK.dark : LOOK.light;
  const sw = screen.width / (screen.height / SH);
  return (
    <div aria-hidden className="absolute inset-0" style={{ background: look.bg }}>
      <Boundary>
        <Canvas dpr={Math.min(window.devicePixelRatio, 1.75)} frameloop={still ? "demand" : "always"} gl={{ antialias: true, powerPreference: "high-performance" }}>
          <Lens screen={screen} />
          <color attach="background" args={[look.bg]} />
          <hemisphereLight args={["#ffffff", "#7b8498", look.amb]} />
          <directionalLight position={[4, 8, 9]} intensity={look.key} />
          <pointLight position={[0, 3.2, -3.6]} color="#5d8cff" intensity={mood === "answering" ? 18 : 8} distance={9} />
          <Hall sw={sw} look={look} night={night} />
          <Team mood={mood} sw={sw} look={look} />
          <TableDiagram mood={mood} />
        </Canvas>
      </Boundary>
    </div>
  );
}
