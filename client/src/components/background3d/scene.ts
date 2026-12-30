import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { logoShape } from "@/components/3d/build";
import { brain, masts, parts, portal, rand, signs, summit, type Shape } from "./layout";
import { createLife } from "./life";
import { atmosphere, createMaterials, groundMaterial, shader, skyMaterial, uniforms } from "./materials";
import { blend, sample } from "./path";

/** A crown of overlapping leaf clumps with ragged edges, lighter toward the top. */
function foliage(small: boolean) {
  const clumps = [[0, 0, 0, 0.36], [0.22, 0.08, 0.1, 0.25], [-0.21, 0.03, -0.12, 0.27], [0.03, 0.24, -0.04, 0.24], [-0.08, -0.04, 0.22, 0.24], [0.12, -0.1, -0.2, 0.23], [-0.18, 0.18, 0.12, 0.2]];
  const list = clumps.map(([x, y, z, r], k) => {
    const g = new THREE.IcosahedronGeometry(r, small ? 1 : 3), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const n = Math.sin(vx * 61 + k) * Math.sin(vy * 53) * Math.sin(vz * 67), m = Math.sin(vx * 23 + vy * 31 + vz * 29);
      p.setXYZ(i, vx * (1 + n * 0.34) + x, vy * (1 + n * 0.34) + y, vz * (1 + n * 0.34) + z);
      const light = 0.55 + (vy + y + 0.45) * 0.5 + n * 0.55 + m * 0.12;
      col.set([0.13 * light, 0.27 * light, 0.1 * light], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
  const out = mergeGeometries(list)!;
  list.forEach((g) => g.dispose());
  return out;
}

/** Body, glasshouse and four wheels. Vertex colours keep glass and tyres dark whatever the paint. */
function carGeometry() {
  const part = (g: THREE.BufferGeometry, shade: number) => {
    const n = g.index ? g.toNonIndexed() : g;
    n.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 3).fill(shade), 3));
    return n;
  };
  const list = [
    part(new RoundedBoxGeometry(1.85, 0.62, 4.3, 3, 0.24).translate(0, 0.68, 0), 1),
    part(new RoundedBoxGeometry(1.66, 0.6, 2.2, 3, 0.26).translate(0, 1.2, -0.2), 0.06),
    part(new RoundedBoxGeometry(1.6, 0.09, 1.5, 2, 0.04).translate(0, 1.5, -0.25), 1),
    ...[-1, 1].flatMap((x) => [-1.4, 1.4].map((z) => part(new THREE.CylinderGeometry(0.37, 0.37, 0.28, 16).rotateZ(Math.PI / 2).translate(x * 0.84, 0.37, z), 0.025))),
  ];
  const out = mergeGeometries(list)!;
  list.forEach((g) => g.dispose());
  return out;
}

/** Builds the campus once, and returns the handful of things that change from frame to frame. */
export function createCampus(renderer: THREE.WebGLRenderer, small: boolean) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.5, 1600);
  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x; };
  const materials = createMaterials();
  (materials.of("leaf", "tree") as THREE.MeshStandardMaterial).vertexColors = true;
  trash.push(materials);
  const scale = small ? 0.5 : 1;

  /* ---------- Sky, fog and light ---------- */
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(700, 32, 16)), keep(skyMaterial()));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  const fog = new THREE.Fog("#ffffff", small ? 130 : 180, small ? 620 : 820);
  scene.fog = fog;
  const hemi = new THREE.HemisphereLight("#ffffff", "#8b97ad", 1);
  const sun = new THREE.DirectionalLight("#fff4e2", 2);
  if (!small) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -105, right: 105, top: 105, bottom: -105, near: 10, far: 520 });
    sun.shadow.autoUpdate = false;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.6;
  }
  const violet = new THREE.DirectionalLight("#7d5cff", 0);
  violet.position.set(120, 40, -60);
  scene.add(sky, hemi, sun, sun.target, violet);

  /* ---------- Ground ---------- */
  const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(1400, 2200)), keep(groundMaterial()));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.05, -500);
  scene.add(ground);
  const shadows = new THREE.Mesh(ground.geometry, keep(new THREE.ShadowMaterial({ color: "#16254a", opacity: 0.2, depthWrite: false })));
  shadows.rotation.copy(ground.rotation);
  shadows.position.set(0, 0, -500);
  shadows.receiveShadow = true;
  if (!small) scene.add(shadows);

  /* ---------- Architecture: one instanced mesh per shape, material and stretch of the route ---------- */
  const geometry: Record<Shape, THREE.BufferGeometry> = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, small ? 24 : 40),
    taper: new THREE.CylinderGeometry(0.22, 0.5, 1, 12),
    ring: new THREE.TorusGeometry(0.5, 0.014, 10, 96),
    arch: new THREE.TorusGeometry(0.5, 0.012, 8, 64, Math.PI),
    ball: new THREE.SphereGeometry(0.5, 20, 14),
    tree: foliage(small),
  };
  Object.values(geometry).forEach(keep);
  const groups = new Map<string, typeof parts>();
  for (const p of parts) {
    if (small && p.fine) continue;
    const key = `${p.shape}|${p.m}|${Math.floor(p.z / 240)}`;
    const list = groups.get(key);
    if (list) list.push(p); else groups.set(key, [p]);
  }
  const o = new THREE.Object3D();
  for (const list of groups.values()) {
    const { shape, m } = list[0];
    const mesh = new THREE.InstancedMesh(geometry[shape], materials.of(m, shape), list.length);
    list.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z);
      o.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
      o.scale.set(p.sx, p.sy, shape === "ring" || shape === "arch" ? p.sx * p.sz : p.sz);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = !small && m !== "glow" && m !== "violet";
    mesh.receiveShadow = !small && (m === "white" || m === "paving");
    scene.add(mesh);
  }

  /* ---------- People at work and on their way ---------- */
  const life = createLife(small);
  scene.add(life.group);
  trash.push(life);

  /* ---------- Signs ---------- */
  const signMeshes: THREE.Mesh[] = [];
  for (const s of signs) {
    const draw = (dark: boolean) => {
      const c = document.createElement("canvas");
      c.width = 1024; c.height = Math.max(64, Math.round((1024 * s.h) / s.w));
      const g = c.getContext("2d")!;
      g.fillStyle = dark ? "rgba(8,14,36,0.9)" : "rgba(250,252,255,0.92)";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = dark ? "#5b8dff" : "#1f55f0";
      g.fillRect(0, 0, 14, c.height); g.fillRect(0, c.height - 6, c.width, 6);
      const tall = s.h > 4;
      let size = Math.min(c.height * (tall ? 0.2 : 0.56), 110);
      g.textAlign = "center"; g.textBaseline = "middle";
      const font = () => (g.font = `600 ${size}px 'Instrument Sans Variable', Arial, sans-serif`);
      for (font(); g.measureText(s.text).width > c.width - 90; size -= 4) font();
      g.fillStyle = dark ? "#dfe9ff" : "#0b1630";
      g.fillText(s.text, c.width / 2, c.height * (tall ? 0.24 : 0.52));
      if (tall) for (let i = 0; i < 24; i++) {
        const h = c.height * (0.12 + 0.34 * Math.abs(Math.sin(i * 1.9 + s.w) * Math.cos(i * 0.6)));
        g.fillStyle = i % 5 === 0 ? (dark ? "#8a6bff" : "#6a55e8") : dark ? "#3f74f0" : "#5b8bf5";
        g.fillRect(60 + i * 38, c.height * 0.86 - h, 24, h);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return keep(t);
    };
    const geo = keep(new THREE.PlaneGeometry(s.w, s.h));
    const pairs = [false, true].map((dark) => keep(new THREE.MeshBasicMaterial({ map: draw(dark), transparent: true, side: THREE.DoubleSide })));
    const mesh = new THREE.Mesh(geo, pairs[0]);
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.y = s.ry ?? 0;
    mesh.userData.pair = pairs;
    signMeshes.push(mesh);
    scene.add(mesh);
  }

  /* ---------- Data streams: light that runs along pipes and links ---------- */
  const stream = (day: string, night: string, speed: number) => keep(shader({
    transparent: true, depthWrite: false,
    uniforms: { uA: { value: new THREE.Color(day) }, uB: { value: new THREE.Color(night) }, uSpeed: { value: speed } },
    vertexShader: `varying float vLen;
      #include <fog_pars_vertex>
      void main(){ vLen=uv.x; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying float vLen; uniform float uMix,uTime,uSpeed; uniform vec3 uA,uB;
      #include <fog_pars_fragment>
      void main(){ float q=fract(vLen*.09-uTime*uSpeed); float p=smoothstep(.6,1.,q);
        gl_FragColor=vec4(mix(uA,uB,uMix)*(1.+p*uMix*1.6), .22+p*.75);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
  const blueStream = stream("#2f6df0", "#4f8cff", 0.35), violetStream = stream("#6a55e8", "#8d6bff", 0.28);
  const tube = (pts: [number, number, number][], r: number, m: THREE.Material) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const len = curve.getLength();
    const g = keep(new THREE.TubeGeometry(curve, Math.min(90, Math.ceil(len / 2)), r, 6));
    for (let i = 0; i < g.attributes.uv.count; i++) g.attributes.uv.setX(i, g.attributes.uv.getX(i) * len);
    scene.add(new THREE.Mesh(g, m));
  };
  masts.forEach(([x, h, z], i) => {
    const next = masts[i + 1];
    if (next) tube([[x, h + 1.2, z], [(x + next[0]) / 2, Math.max(h, next[1]) + 7, (z + next[2]) / 2], [next[0], next[1] + 1.2, next[2]]], 0.16, blueStream);
    tube([[x, 1.6, z], [x * 0.66, 3, z - 6], [Math.sign(x) * 15, 2.4, z - 12]], 0.3, violetStream);
  });
  for (const s of [-1, 1]) tube([[s * 14.5, 6, -186], [s * 13, 7, -250], [s * 15, 6, -316]], 0.34, blueStream);
  /* Server links into the gateway of the data centre. */
  for (const s of [-1, 1]) for (let z = -500; z >= -590; z -= 30) tube([[s * 13, 9, z], [s * 7, 14, z - 4], [0, 15.5, z - 8]], 0.12, blueStream);
  for (const [x, z] of [[-40, -500], [40, -522], [-42, -566], [42, -588]]) tube([[x, 17, z], [x * 0.7, 26, z], [Math.sign(x) * 27, 20, z]], 0.22, violetStream);
  for (let y = 26; y <= 90; y += 32) tube([[summit.x, y, summit.z + 12], [14, y * 0.6, -940], [0, portal.y, portal.z]], 0.12, violetStream);

  /* ---------- The neural network at the heart of the AI centre ---------- */
  const network = new THREE.Group();
  network.position.set(brain.x, brain.y, brain.z);
  const count = small ? 46 : 90;
  const nodes = Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(brain.r * (0.55 + 0.45 * rand()));
  });
  const nodeMesh = new THREE.InstancedMesh(geometry.ball, materials.of("glow", "ball"), count);
  nodes.forEach((n, i) => { o.position.copy(n); o.rotation.set(0, 0, 0); o.scale.setScalar(0.35 + rand() * 0.8); o.updateMatrix(); nodeMesh.setMatrixAt(i, o.matrix); });
  const linkPos: number[] = [], linkUv: number[] = [];
  nodes.forEach((a, i) => nodes.map((b, j) => [a.distanceTo(b), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([d, j]) => {
    if (j < i) return;
    const off = rand() * 20;
    linkPos.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z);
    linkUv.push(off, 0, off + d, 0);
  }));
  const links = keep(new THREE.BufferGeometry());
  links.setAttribute("position", new THREE.Float32BufferAttribute(linkPos, 3));
  links.setAttribute("uv", new THREE.Float32BufferAttribute(linkUv, 2));
  network.add(nodeMesh, new THREE.LineSegments(links, violetStream));
  scene.add(network);

  /* ---------- Holographic panels ---------- */
  const holo = keep(shader({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying float vSeed;
      #include <fog_pars_vertex>
      void main(){ vUv=uv; vSeed=modelMatrix[3].z*.13+modelMatrix[3].x*.31; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 vUv; varying float vSeed; uniform float uMix,uTime;
      #include <fog_pars_fragment>
      float h(float n){ return fract(sin(n)*43758.5453); }
      void main(){
        vec2 p=vUv; float edge=max(step(p.x,.012)+step(.988,p.x),step(p.y,.018)+step(.982,p.y));
        float row=floor(p.y*11.); float line=step(.35,fract(p.y*11.))*step(fract(p.y*11.),.62);
        float text=line*step(.08,p.x)*step(p.x,.2+.6*h(row+vSeed))*step(row,7.);
        float head=step(.82,p.y)*step(p.y,.9)*step(.08,p.x)*step(p.x,.46);
        float scan=smoothstep(.94,1.,fract(p.y*.5-uTime*.12+vSeed))*.2;
        vec3 c=mix(vec3(.12,.36,.86),vec3(.36,.6,1.),uMix);
        gl_FragColor=vec4(c, .09+edge*.6+text*.55+head*.8+scan);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
  const panelGeo = keep(new THREE.PlaneGeometry(1, 1));
  const floaters: { m: THREE.Object3D; y: number; phase: number; spin: number }[] = [];
  const float = (m: THREE.Object3D, x: number, y: number, z: number, spin = 0) => {
    m.position.set(x, y, z);
    floaters.push({ m, y, phase: rand() * 6.3, spin });
    scene.add(m);
  };
  for (const [x, y, z, w, ry] of [
    [-14, 17, 34, 7, 0.5], [16, 24, 12, 6, -0.5], [12, 18, -86, 9, -0.6], [-24, 22, -104, 8, 0.7], [15, 30, -148, 7, -0.4],
    [-18, 14, -346, 9, 0.6], [19, 24, -388, 8, -0.6], [-20, 25, -432, 9, 0.5], [-20, 16, -668, 8, 0.8], [26, 27, -690, 9, -0.7],
    [-16, 40, -842, 9, 0.5], [-24, 30, -960, 10, 0.6], [26, 34, -966, 9, -0.6],
  ]) {
    const m = new THREE.Mesh(panelGeo, holo);
    m.scale.set(w, w * 0.62, 1);
    m.rotation.y = ry;
    float(m, x, y, z);
  }

  /* ---------- Software architecture models: stacked layers joined by a spine ---------- */
  for (const [x, y, z] of [[17, 20, -352], [-19, 27, -398], [18, 31, -440]]) {
    const g = new THREE.Group();
    ["glow", "white", "violet", "white"].forEach((m, i) => {
      const slab = new THREE.Mesh(geometry.box, materials.of(m as "glow", "box"));
      slab.scale.set(5 - (i % 2) * 0.8, 0.28, 5 - (i % 2) * 0.8);
      slab.position.y = i * 1.5;
      g.add(slab);
      for (const [dx, dz] of [[-1.6, -1.6], [1.6, 1.6]]) {
        const pin = new THREE.Mesh(geometry.box, materials.of("metal", "box"));
        pin.scale.set(0.12, 1.5, 0.12);
        pin.position.set(dx, i * 1.5 - 0.75, dz);
        if (i) g.add(pin);
      }
    });
    float(g, x, y, z, 0.22);
  }

  /* ---------- API gateways over the data centre aisle ---------- */
  for (const z of [-512, -558]) {
    const g = new THREE.Mesh(keep(new THREE.TorusGeometry(3.4, 0.34, 10, 6)), materials.of("metal", "box"));
    const core = new THREE.Mesh(geometry.ball, materials.of("glow", "ball"));
    core.scale.setScalar(1.6);
    g.add(core);
    float(g, 0, 15.5, z, 0.35);
  }

  /* ---------- Technology marks over the infrastructure district ---------- */
  (["react", "node", "python", "typescript", "docker", "postgresql", "redis", "flutter", "nginx"] as const).forEach((id, i) => {
    const g = new THREE.Group();
    const back = new THREE.Mesh(geometry.cyl, materials.of("white", "box"));
    back.scale.set(6, 0.5, 6);
    back.rotation.x = Math.PI / 2;
    const mark = new THREE.Mesh(logoShape(id, 3.4, 0.5), materials.of("glow", "box"));
    mark.position.z = 0.55;
    g.add(back, mark);
    const s = i % 2 ? 1 : -1;
    float(g, s * (13 + (i % 3) * 4), 13 + (i % 4) * 5, -196 - i * 13, 0);
    g.rotation.y = -s * 0.35;
  });

  /* ---------- Traffic, air transport and lifts ---------- */
  const cars = Array.from({ length: Math.round(56 * scale) }, (_, i) => {
    const far = i % 3 !== 0, dir = i % 2 ? 1 : -1;
    return { x: far ? dir * (76 + (i % 5 === 0 ? 4 : 1.5)) : dir * 4.6, z: rand() * 1300, v: (6 + rand() * 10) * dir, far };
  });
  const flyers = Array.from({ length: Math.round(16 * scale) }, () => ({ x: (rand() < 0.5 ? -1 : 1) * (36 + rand() * 80), y: 45 + rand() * 45, z: rand() * 1300, v: (rand() < 0.5 ? -1 : 1) * (8 + rand() * 8) }));
  const lifts = [[-13.2, -7.4, 3, 40], [13.2, -7.4, 3, 40], [-32.7, -74.8, 3, 40], [28, -100.6, 3, 38], [34, -855.6, 14, 100], [-22, -10, 3, 52], [22, -10, 3, 52]];
  const instanced = (n: number, m: THREE.Material, g: THREE.BufferGeometry = geometry.box) => {
    const mesh = new THREE.InstancedMesh(g, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const car = carGeometry();
  keep(car);
  const paint = keep(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.22 }));
  const bodies = instanced(cars.length, paint, car), lamps = instanced(cars.length, materials.of("glow", "box"));
  const tints = ["#f2f3f5", "#1c2330", "#8b929e", "#27457e", "#8e2f2c"].map((c) => new THREE.Color(c));
  cars.forEach((_, i) => bodies.setColorAt(i, tints[i % tints.length]));
  const pods = instanced(flyers.length, materials.of("metal", "box"), geometry.ball), trails = instanced(flyers.length, materials.of("glow", "box"));
  const cabins = instanced(lifts.length, materials.of("warm", "box"));
  const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  };
  const wrap = (z: number) => 160 - (((z % 1300) + 1300) % 1300);
  const traffic = (t: number) => {
    cars.forEach((c, i) => {
      const z = wrap(c.z + c.v * t);
      /* The boulevard is kept clear where buildings stand on it. */
      const hide = !c.far && (z > 140 || z < -440);
      const k = hide ? 0 : 1;
      place(bodies, i, c.x, 0, z, k, k, k);
      place(lamps, i, c.x, 0.3, z, 1.9 * k, 0.08 * k, 4.3 * k);
    });
    flyers.forEach((f, i) => {
      const z = wrap(f.z + f.v * t), y = f.y + Math.sin(t * 0.4 + i) * 1.5;
      place(pods, i, f.x, y, z, 2.2, 1, 5);
      place(trails, i, f.x, y - 0.1, z + Math.sign(f.v) * 4, 0.14, 0.14, 4.5);
    });
    lifts.forEach(([x, z, lo, hi], i) => place(cabins, i, x, lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t * 0.22 + i * 2.1)), z, 1.4, 2.2, 0.6));
    for (const m of [bodies, lamps, pods, trails, cabins]) m.instanceMatrix.needsUpdate = true;
  };

  /* ---------- Data motes drifting near the route ---------- */
  const motes = Math.round(1100 * scale);
  const pos = new Float32Array(motes * 3);
  for (let i = 0; i < motes; i++) pos.set([(rand() - 0.5) * 90, 1 + rand() * 52, 170 - rand() * 1200], i * 3);
  const moteGeo = keep(new THREE.BufferGeometry());
  moteGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const moteMat = keep(shader({
    transparent: true, depthWrite: false,
    uniforms: { uSize: { value: 1 } },
    vertexShader: `uniform float uTime,uSize; varying float vA;
      #include <fog_pars_vertex>
      void main(){ vec3 p=position; p.y+=sin(uTime*.35+position.z*.3)*1.2; p.x+=cos(uTime*.25+position.y)*.8;
        vec4 mvPosition=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
        gl_PointSize=clamp(uSize*46./-mvPosition.z,0.,6.); vA=smoothstep(2.,14.,-mvPosition.z);
      #include <fog_vertex>
      }`,
    fragmentShader: `varying float vA; uniform float uMix;
      #include <fog_pars_fragment>
      void main(){ float d=1.-smoothstep(.25,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(mix(vec3(.16,.38,.85),vec3(.55,.72,1.),uMix), d*vA*mix(.4,.85,uMix));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  }));
  const dust = new THREE.Points(moteGeo, moteMat);
  dust.frustumCulled = false;
  scene.add(dust);

  /* ---------- Glow: a soft halo stands in for bloom, at a fraction of the cost ---------- */
  const halo = document.createElement("canvas");
  halo.width = halo.height = 128;
  const hg = halo.getContext("2d")!, grad = hg.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.25, "rgba(255,255,255,.35)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  hg.fillStyle = grad; hg.fillRect(0, 0, 128, 128);
  const haloTex = keep(new THREE.CanvasTexture(halo));
  const halos = [["#4f86ff", 1], ["#8a63ff", 1]].map(([c]) => keep(new THREE.SpriteMaterial({ map: haloTex, color: c as string, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })));
  const glow = (x: number, y: number, z: number, size: number, m = 0) => { const s = new THREE.Sprite(halos[m]); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); };
  masts.forEach(([x, h, z]) => glow(x, h + 1.2, z, 12));
  glow(brain.x, brain.y, brain.z, 46, 1); glow(0, portal.y, portal.z - 2, 74, 0); glow(summit.x, 128, summit.z, 22, 1);
  glow(0, 26, 82, 36); glow(0, 44, -6, 46, 1); glow(28, 45, -116, 34);

  /* ---------- Reflections: the sky itself, captured once for each theme ---------- */
  const env = [0, 1].map((dark) => {
    const s = new THREE.Scene();
    const mix = uniforms.mix.value;
    uniforms.mix.value = dark;
    const dome = sky.material.clone();
    dome.uniforms.uMix = { value: dark };
    s.add(new THREE.Mesh(sky.geometry, dome));
    /* Bright strips and a dark horizon give glass something to mirror. */
    const strip = (c: string, i: number, x: number, y: number, z: number, w: number, h: number) => {
      const m = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.scale.set(w, h, 1); m.lookAt(0, 0, 0); s.add(m);
    };
    if (dark) { strip("#4f7dff", 3, 300, 40, 0, 500, 24); strip("#7b55ff", 2, -300, 60, -100, 300, 40); strip("#ffffff", 3, 0, 400, 100, 300, 60); }
    else { strip("#ffffff", 2.4, -250, 220, 120, 260, 120); strip("#6c7f9f", 1, 300, 30, -80, 700, 60); strip("#54678c", 1, -300, 14, 80, 600, 40); }
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2 + rand() * 0.05, h = 20 + rand() * 110, w = 14 + rand() * 22;
      const m = new THREE.Mesh(geometry.box, new THREE.MeshBasicMaterial({ color: new THREE.Color(dark ? (i % 3 ? "#0b1028" : "#3a3560") : i % 3 ? "#6f7f99" : "#aab6c8") }));
      m.position.set(Math.cos(a) * 260, h / 2 - 8, Math.sin(a) * 260); m.scale.set(w, h, w); s.add(m);
    }
    const gen = new THREE.PMREMGenerator(renderer);
    const tex = keep(gen.fromScene(s, 0, 0.5, 1600).texture);
    gen.dispose();
    s.traverse((c) => { if (c instanceof THREE.Mesh) (c.material as THREE.Material).dispose(); });
    uniforms.mix.value = mix;
    return tex;
  });

  /* ---------- Per frame ---------- */
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), anchor = new THREE.Vector3(1e9, 0, 0), ahead = new THREE.Vector3();
  let painted = -1, time = -1;

  function theme(mix: number) {
    if (painted === mix) return;
    painted = mix;
    uniforms.mix.value = mix;
    materials.paint(mix);
    fog.color.lerpColors(atmosphere.fog[0], atmosphere.fog[1], mix);
    hemi.color.set("#cfe0ff").lerp(new THREE.Color("#4f63b8"), mix);
    hemi.groundColor.set("#9a8a78").lerp(new THREE.Color("#0a0d1c"), mix);
    hemi.intensity = THREE.MathUtils.lerp(0.72, 0.6, mix);
    sun.color.set("#ffdcab").lerp(new THREE.Color("#8ea6ff"), mix);
    sun.intensity = THREE.MathUtils.lerp(3.1, 0.7, mix);
    life.theme(mix);
    violet.intensity = 1.1 * mix;
    (shadows.material as THREE.ShadowMaterial).opacity = THREE.MathUtils.lerp(0.36, 0.34, mix);
    halos[0].opacity = 0.05 + 0.6 * mix;
    halos[1].opacity = 0.04 + 0.55 * mix;
    scene.environment = env[mix > 0.5 ? 1 : 0];
    signMeshes.forEach((s) => { s.material = (s.userData.pair as THREE.Material[])[mix > 0.5 ? 1 : 0]; });
  }

  /**
   * @param u    place on the route, 0 to 1
   * @param bank roll into turns, in radians
   * @returns how strongly the view should be veiled for reading
   */
  function frame(u: number, t: number, width: number, height: number, bank: number, px: number, py: number) {
    sample(u, eye, look);
    const aspect = width / height;
    camera.aspect = aspect;
    /* A portrait screen gets a wider lens, or the buildings would fill it. */
    camera.fov = aspect < 1 ? THREE.MathUtils.lerp(66, 46, aspect) : 46;
    camera.position.copy(eye);
    camera.position.x += px * 1.4;
    camera.position.y -= py * 0.8;
    camera.lookAt(look);
    camera.rotateZ(bank);
    const shift = aspect > 1.2 ? blend(u, "shift") : 0;
    camera.setViewOffset(width, height, -shift * width, aspect < 1 ? height * 0.04 : 0, width, height);
    sky.position.copy(camera.position);

    /* The shadow map covers the stretch ahead, and is redrawn only after the camera has moved on. */
    camera.getWorldDirection(ahead);
    ahead.multiplyScalar(80).add(camera.position).setY(0);
    if (!small && anchor.distanceTo(ahead) > 36) {
      anchor.copy(ahead);
      sun.position.set(ahead.x - 150, 120, ahead.z + 100);
      sun.target.position.copy(ahead);
      sun.target.updateMatrixWorld();
      sun.shadow.needsUpdate = true;
    } else if (small) sun.position.set(-150, 120, 100);

    if (t !== time) {
      time = t;
      uniforms.time.value = t;
      traffic(t);
      life.step(t);
      network.rotation.y = t * 0.09;
      for (const f of floaters) { f.m.position.y = f.y + Math.sin(t * 0.55 + f.phase) * 0.6; if (f.spin) f.m.rotation.y = t * f.spin + f.phase; }
    }
    return blend(u, "calm");
  }

  return {
    scene, camera, theme, frame,
    /** Sheds what costs most when frames run slow. */
    lighten() { dust.visible = false; sun.castShadow = false; shadows.visible = false; },
    resolution(dpr: number) { moteMat.uniforms.uSize.value = dpr * 1.6; },
    dispose() {
      scene.traverse((c) => { if (c instanceof THREE.InstancedMesh) c.dispose(); });
      trash.forEach((x) => x.dispose()); sun.dispose(); scene.clear();
    },
  };
}
export type Campus = ReturnType<typeof createCampus>;
