// The 3D homelab on /projects/homelab: a mini PC whose lid lifts to show six
// small rooms. Plain three.js, loaded only by components/homelab-explorer.tsx,
// which owns the words, the buttons and which room is showing. This file only
// draws, and says when a room is tapped.
//
// It draws a frame only while something is moving, so an idle page costs
// nothing. Units: the box is 6 wide; y is up; the front faces +z.
import * as T from "three";
import {
  ROOM_IDS,
  ROOMS,
  type HomelabView,
  type RoomId,
} from "@/lib/homelab-rooms";

/** A design token, or a pair of [light theme, dark theme] tokens. */
type Token = string | [string, string];
type Drawn = {
  x: CanvasRenderingContext2D;
  t: T.CanvasTexture;
  m: T.MeshBasicMaterial;
};

export interface HomelabScene {
  go(view: HomelabView): void;
  /** Turn the thing a room does on or off. */
  set(room: RoomId, on: boolean): void;
  dispose(): void;
}

export function createHomelabScene(
  stage: HTMLElement,
  { onPick }: { onPick: (room: RoomId | null) => void }
): HomelabScene {
  const listeners = new AbortController(),
    { signal } = listeners;
  const on = Object.fromEntries(ROOM_IDS.map((r) => [r, false])) as Record<
    RoomId,
    boolean
  >;
  let view: HomelabView = "closed";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  stage.append(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "A 3D model of a mini PC with six small rooms inside. The buttons after it do everything tapping it does."
  );
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(28, 1, 1, 100);

  // Materials take their colour from the design tokens and follow the theme.
  const probe = document.createElement("i");
  probe.hidden = true;
  stage.append(probe);
  const px = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  const css = (token: string) => {
    probe.style.color = `var(${token})`;
    px.fillStyle = getComputedStyle(probe).color;
    px.fillRect(0, 0, 1, 1);
    const [r, g, b] = px.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  };
  const mats: [T.MeshStandardMaterial, Token][] = [];
  // A pair is [light theme, dark theme], for parts that must stay dark (or pale) in both.
  const mat = (token: Token, o: T.MeshStandardMaterialParameters = {}) => {
    const m = new T.MeshStandardMaterial({ roughness: 0.75, ...o });
    mats.push([m, token]);
    return m;
  };
  const M = {
    shell: mat("--neutral-300", { roughness: 0.45, metalness: 0.15 }),
    wall: mat("--neutral-200"),
    floor: mat("--card"),
    soft: mat(["--neutral-400", "--neutral-500"]),
    pale: mat(["--neutral-100", "--neutral-800"]),
    deep: mat(["--neutral-700", "--neutral-400"]),
    dark: mat(["--neutral-800", "--neutral-0"]),
    port: mat(["--neutral-600", "--neutral-0"]),
    rug: mat("--mark-surface"),
    amber: mat("--mark"),
    leaf: mat("--success"),
    teal: mat("--mark-teal"),
    mug: mat("--mark-fill", { roughness: 0.35 }),
    coffee: mat("--mark-fill-pressed"),
  };
  const shade = mat("--mark-surface", {
    emissive: "white",
    emissiveIntensity: 0,
  });
  const eyes = mat("--mark", { emissive: "white", emissiveIntensity: 0.5 });
  const led = mat("--mark", { emissive: "white", emissiveIntensity: 0.8 });

  // ---- Shapes
  const rrect = <P extends T.Path>(w: number, d: number, r: number, s: P) => {
    const x = w / 2,
      y = d / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.quadraticCurveTo(x, -y, x, -y + r);
    s.lineTo(x, y - r);
    s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y);
    s.quadraticCurveTo(-x, y, -x, y - r);
    s.lineTo(-x, -y + r);
    s.quadraticCurveTo(-x, -y, -x + r, -y);
    return s;
  };
  const put = (
    geo: T.BufferGeometry,
    m: T.Material,
    parent: T.Object3D,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  // A box with softened edges, standing on y.
  const box = (
    w: number,
    h: number,
    d: number,
    m: T.Material,
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r = 0.06
  ) => {
    const n = 5,
      half = [w / 2, h / 2, d / 2],
      b = Math.min(r, ...half),
      g = new T.BoxGeometry(1, 1, 1, 2 * n + 1, 2 * n + 1, 2 * n + 1),
      P = g.attributes.position,
      N = g.attributes.normal,
      dir = new T.Vector3();
    for (let i = 0; i < P.count; i++) {
      const step = [P.getX(i), P.getY(i), P.getZ(i)].map((v) =>
          Math.round((v + 0.5) * (2 * n + 1))
        ),
        side = step.map((q) => (q <= n ? -1 : 1));
      dir
        .fromArray(
          step.map((q, a) => (side[a] * (q <= n ? n - q : q - n - 1)) / n)
        )
        .normalize();
      N.setXYZ(i, dir.x, dir.y, dir.z);
      P.setXYZ(
        i,
        side[0] * (half[0] - b) + dir.x * b,
        side[1] * (half[1] - b) + dir.y * b + h / 2,
        side[2] * (half[2] - b) + dir.z * b
      );
    }
    return put(g, m, parent, x, y, z);
  };
  const cyl = (
    r1: number,
    r2: number,
    h: number,
    m: T.Material,
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    n = 32
  ) => put(new T.CylinderGeometry(r1, r2, h, n), m, parent, x, y + h / 2, z);
  const ring = (
    w: number,
    h: number,
    m: T.Material,
    parent: T.Object3D,
    y: number
  ) => {
    const s = rrect(w, w, 0.75, new T.Shape());
    s.holes.push(rrect(w - 0.3, w - 0.3, 0.6, new T.Path()));
    const g = new T.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 28,
    });
    g.rotateX(-Math.PI / 2);
    return put(g, m, parent, 0, y, 0);
  };
  const slab = (
    w: number,
    h: number,
    r: number,
    m: T.Material,
    parent: T.Object3D,
    y: number
  ) => {
    const g = new T.ExtrudeGeometry(rrect(w, w, r, new T.Shape()), {
      depth: h,
      bevelEnabled: false,
      curveSegments: 28,
    });
    g.rotateX(-Math.PI / 2);
    return put(g, m, parent, 0, y, 0);
  };

  // ---- The box
  const W = 6,
    pc = new T.Group();
  scene.add(pc);
  slab(W - 0.4, 0.12, 0.6, M.deep, pc, 0);
  slab(W, 0.14, 0.75, M.shell, pc, 0.1);
  slab(W - 0.3, 0.03, 0.6, M.floor, pc, 0.24);
  ring(W, 0.62, M.shell, pc, 0.24);
  box(W - 0.3, 0.6, 0.1, M.wall, pc, 0, 0.25, 0, 0.03);
  for (const x of [-0.97, 0.97])
    box(0.1, 0.6, W - 0.3, M.wall, pc, x, 0.25, 0, 0.03);
  // front ports, drawn in the base
  const face = W / 2 + 0.01;
  cyl(0.13, 0.13, 0.04, M.port, pc, -2.05, 0.48, face).rotation.x = Math.PI / 2;
  cyl(0.05, 0.05, 0.05, led, pc, -1.65, 0.475, face, 16).rotation.x =
    Math.PI / 2;
  for (const x of [0.7, 1.35])
    box(0.46, 0.18, 0.03, M.dark, pc, x, 0.41, face, 0.012);
  box(0.3, 0.11, 0.03, M.dark, pc, 1.95, 0.445, face, 0.012);

  const lid = new T.Group();
  pc.add(lid);
  const lidMats = [M.shell.clone(), M.deep.clone()];
  mats.push([lidMats[0], "--neutral-300"], [lidMats[1], "--neutral-400"]);
  lidMats.forEach((m) => {
    m.transparent = true;
  });
  ring(W, 1.24, lidMats[0], lid, 0.88);
  slab(W, 0.14, 0.75, lidMats[0], lid, 2.12);
  slab(W - 0.55, 0.03, 0.5, lidMats[1], lid, 2.25);
  slab(W - 0.63, 0.035, 0.46, lidMats[0], lid, 2.25);
  for (let i = 0; i < 9; i++)
    box(
      0.05,
      0.3,
      0.9,
      lidMats[1],
      lid,
      W / 2,
      1.25,
      -1.6 + i * 0.4,
      0.02
    ).scale.z = 0.16;

  // ---- A mug, for scale
  const mug = new T.Group();
  mug.position.set(-2.6, 0, -5.6);
  scene.add(mug);
  put(
    new T.LatheGeometry(
      [
        [0, 0],
        [1.4, 0],
        [1.6, 0.15],
        [1.65, 3.6],
        [1.55, 3.68],
        [1.45, 3.6],
        [1.42, 0.3],
        [0, 0.3],
      ].map((p) => new T.Vector2(p[0], p[1])),
      56
    ),
    M.mug,
    mug
  );
  cyl(1.43, 1.43, 0.05, M.coffee, mug, 0, 3.1, 0, 48);
  {
    const h = put(
      new T.TorusGeometry(0.95, 0.2, 14, 40, Math.PI),
      M.mug,
      mug,
      -1.6,
      1.85,
      0
    );
    h.rotation.z = Math.PI / 2;
  }

  // ---- Rooms
  const at: Record<RoomId, [number, number]> = {
    movies: [-1.92, -1.45],
    desktop: [0, -1.45],
    health: [1.92, -1.45],
    house: [-1.92, 1.45],
    photos: [0, 1.45],
    workshop: [1.92, 1.45],
  };
  const G = {} as Record<RoomId, T.Group>;
  for (const r of ROOM_IDS) {
    G[r] = new T.Group();
    G[r].position.set(at[r][0], 0.27, at[r][1]);
    pc.add(G[r]);
  }

  // Smart home: armchair, lamp, speaker, plant
  const h = G.house;
  cyl(0.72, 0.72, 0.025, M.rug, h, 0.05, 0, 0.25, 56);
  const seat = (
    parent: T.Object3D,
    x: number,
    z: number,
    w: number,
    turn: number
  ) => {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    parent.add(g);
    box(w, 0.28, 0.66, M.soft, g, 0, 0.05, 0, 0.1);
    box(w, 0.66, 0.22, M.soft, g, 0, 0.05, -0.28, 0.1);
    for (const s of [-1, 1])
      box(0.18, 0.46, 0.68, M.soft, g, s * (w / 2 - 0.09), 0.05, 0, 0.08);
    const n = Math.round(w / 0.7);
    for (let i = 0; i < n; i++)
      box(
        (w - 0.4) / n,
        0.13,
        0.46,
        M.pale,
        g,
        ((i - (n - 1) / 2) * (w - 0.4)) / n,
        0.31,
        0.07,
        0.05
      );
    return g;
  };
  seat(h, 0.22, -0.6, 0.95, 0.2);
  cyl(0.2, 0.22, 0.05, M.deep, h, -0.58, 0, -0.9);
  cyl(0.022, 0.022, 1.15, M.deep, h, -0.58, 0.04, -0.9, 12);
  cyl(0.17, 0.29, 0.34, shade, h, -0.58, 1.08, -0.9);
  const bulb = new T.PointLight("white", 0, 4, 1.6);
  bulb.position.set(-0.4, 1.05, -0.6);
  h.add(bulb);
  cyl(0.24, 0.24, 0.04, M.deep, h, -0.35, 0.26, 0.5);
  cyl(0.035, 0.035, 0.26, M.deep, h, -0.35, 0, 0.5, 12);
  cyl(0.11, 0.11, 0.15, M.dark, h, -0.35, 0.3, 0.5);
  {
    const t = cyl(0.112, 0.112, 0.02, led, h, -0.35, 0.425, 0.5);
    t.castShadow = false;
  }
  cyl(0.15, 0.11, 0.24, M.pale, h, 0.62, 0, 0.95);
  for (let i = 0; i < 9; i++) {
    const l = put(
      new T.SphereGeometry(0.12, 14, 10),
      M.leaf,
      h,
      0.62 + Math.cos(i * 2.4) * 0.09,
      0.35 + i * 0.033,
      0.95 + Math.sin(i * 2.4) * 0.09
    );
    l.scale.set(0.55, 1.5, 0.3);
    l.rotation.set(Math.sin(i * 2.4) * 0.7, -i * 2.4, -Math.cos(i * 2.4) * 0.7);
  }

  // Drawn screens and paper
  const drawn = (w: number, hh: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = hh;
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return {
      c,
      x: c.getContext("2d")!,
      t,
      m: new T.MeshBasicMaterial({ map: t, toneMapped: false }),
    };
  };

  const panel = (
    d: Drawn,
    w: number,
    hh: number,
    parent: T.Object3D,
    x: number,
    y: number,
    z: number
  ) => {
    const p = put(new T.PlaneGeometry(w, hh), d.m, parent, x, y, z);
    p.castShadow = p.receiveShadow = false;
    return p;
  };

  // Movies: a TV, a sofa, a rug
  const mv = G.movies,
    film = drawn(640, 360);
  box(1.6, 0.26, 0.36, M.deep, mv, 0, 0, -1.12, 0.04);
  box(1.55, 0.92, 0.07, M.dark, mv, 0, 0.32, -1.14, 0.03);
  panel(film, 1.47, 0.83, mv, 0, 0.78, -1.098);
  cyl(0.7, 0.7, 0.025, M.rug, mv, 0, 0, 0.1, 56).scale.z = 0.8;
  seat(mv, 0.02, 0.75, 1.45, Math.PI);
  const glow = new T.PointLight("white", 0, 3.5, 1.6);
  glow.position.set(0, 0.8, -0.6);
  mv.add(glow);

  // Spare desktop: a desk and a computer that sleeps
  const dk = G.desktop,
    term = drawn(640, 400);
  box(1.6, 0.07, 0.72, M.pale, dk, 0, 0.46, -0.95, 0.03);
  for (const x of [-0.72, 0.72])
    box(0.07, 0.46, 0.62, M.pale, dk, x, 0, -0.95, 0.02);
  box(1.06, 0.7, 0.06, M.dark, dk, 0, 0.68, -1.08, 0.03);
  panel(term, 0.98, 0.62, dk, 0, 1.03, -1.044);
  box(0.08, 0.2, 0.06, M.deep, dk, 0, 0.52, -1.1, 0.02);
  box(0.36, 0.03, 0.24, M.deep, dk, 0, 0.53, -1.08, 0.014);
  box(0.6, 0.035, 0.2, M.deep, dk, -0.06, 0.53, -0.76, 0.015);
  box(0.1, 0.04, 0.15, M.deep, dk, 0.42, 0.53, -0.76, 0.018);
  const chair = new T.Group();
  chair.position.set(0.12, 0, 0.1);
  chair.rotation.y = -0.35;
  dk.add(chair);
  box(0.58, 0.08, 0.54, M.soft, chair, 0, 0.34, 0, 0.035);
  cyl(0.045, 0.045, 0.34, M.deep, chair, 0, 0, 0, 12);
  cyl(0.25, 0.27, 0.04, M.deep, chair, 0, 0, 0);
  box(0.54, 0.46, 0.07, M.soft, chair, 0, 0.4, 0.27, 0.03);

  // Photos: a mixed pile, and two trays to sort it into
  const ph = G.photos,
    art = [0, 1, 2].map(() => drawn(220, 170));
  const prints: { g: T.Group; from: number[]; to: number[] }[] = [];
  const labels = ["Keep", "Copies"].map((words, i) => {
    const x = i ? 0.44 : -0.44,
      d = drawn(256, 80);
    box(0.8, 0.04, 0.95, M.soft, ph, x, 0, -0.62, 0.015);
    for (const s of [-1, 1])
      box(0.04, 0.13, 0.95, M.soft, ph, x + s * 0.39, 0, -0.62, 0.015);
    box(0.8, 0.13, 0.04, M.soft, ph, x, 0, -1.08, 0.015);
    box(0.8, 0.17, 0.04, M.soft, ph, x, 0, -0.15, 0.015);
    panel(d, 0.48, 0.15, ph, x, 0.088, -0.126);
    return [d, words] as const;
  });
  for (let i = 0; i < 6; i++) {
    const g = new T.Group();
    ph.add(g);
    box(0.58, 0.014, 0.46, M.pale, g, 0, 0, 0, 0.006);
    const p = put(new T.PlaneGeometry(0.52, 0.4), art[i % 3].m, g, 0, 0.017, 0);
    p.rotation.x = -Math.PI / 2;
    p.castShadow = false;
    prints.push({
      g,
      from: [
        Math.sin(i * 2.3) * 0.34,
        0.01 + i * 0.02,
        0.62 + Math.cos(i * 2.9) * 0.24,
        Math.sin(i * 1.9) * 0.8,
      ],
      to: [
        i < 3 ? -0.44 : 0.44,
        0.05 + (i % 3) * 0.02,
        -0.82 + (i % 3) * 0.2,
        ((i % 3) - 1) * 0.06,
      ],
    });
  }

  // Health checks: a screen and a rack
  const k = G.health,
    screen = drawn(640, 420);
  box(1.14, 0.84, 0.08, M.dark, k, 0.28, 0.32, -1.05, 0.035);
  panel(screen, 1.05, 0.69, k, 0.28, 0.74, -1.005);
  box(0.42, 0.05, 0.34, M.deep, k, 0.28, 0, -1.05, 0.02);
  box(0.1, 0.36, 0.07, M.deep, k, 0.28, 0, -1.07, 0.02);
  box(0.46, 1.3, 0.62, M.deep, k, -0.6, 0, -0.95, 0.045);
  const lights: T.MeshStandardMaterial[] = [];
  for (let i = 0; i < 5; i++) {
    box(0.37, 0.16, 0.03, M.dark, k, -0.6, 0.15 + i * 0.22, -0.64, 0.012);
    const m = mat("--success", { emissive: "white", emissiveIntensity: 0.7 });
    lights.push(m);
    put(
      new T.SphereGeometry(0.026, 12, 8),
      m,
      k,
      -0.48,
      0.23 + i * 0.22,
      -0.62
    );
  }
  box(0.62, 0.32, 0.62, M.soft, k, 0.25, 0, 0.25, 0.1);
  const alarm = new T.PointLight("white", 0, 4, 1.6);
  alarm.position.set(0.2, 1.2, -0.3);
  k.add(alarm);

  // Workshop: the nightly map, pieces and the lines between them
  const mp = G.workshop;
  box(1.68, 0.22, 2.3, M.wall, mp, 0, 0, 0, 0.06);
  const nodes = [
    [0, 0, 0.4],
    [-0.56, -0.7, 0.26],
    [0.05, -0.88, 0.22],
    [0.58, -0.55, 0.28],
    [0.58, 0.38, 0.22],
    [-0.58, 0.3, 0.28],
    [-0.25, 0.86, 0.22],
    [0.4, 0.9, 0.2],
  ];
  const links = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [5, 6],
    [4, 7],
    [1, 2],
  ];
  const nodeM = nodes.map(([x, z, s], i) =>
    box(s, s * (i ? 0.8 : 1.1), s, i ? M.soft : M.teal, mp, x, 0.22, z, 0.045)
  );
  const linkM = links.map(([a, b]) => {
    const A = nodes[a],
      B = nodes[b],
      dx = B[0] - A[0],
      dz = B[1] - A[1],
      g = new T.Group();
    g.position.set(A[0], 0.25, A[1]);
    g.rotation.y = -Math.atan2(dz, dx);
    mp.add(g);
    const len = Math.hypot(dx, dz);
    put(new T.BoxGeometry(len, 0.035, 0.045), M.teal, g, len / 2, 0, 0);
    return g;
  });

  // ---- Light and ground
  const sky = new T.HemisphereLight("white", "white", 1.6);
  scene.add(sky);
  const sun = new T.DirectionalLight("white", 2);
  sun.position.set(-5, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 1,
    far: 30,
  });
  scene.add(sun);
  const ground = new T.Mesh(
    new T.PlaneGeometry(60, 60),
    new T.ShadowMaterial({ opacity: 0.16 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- Theme
  const C: Record<string, string> = {};
  const glowing = new Set([shade, eyes, led, ...lights]);
  // next/font hashes the family name, so ask the page what it is called.
  const family = getComputedStyle(stage).fontFamily;
  function theme() {
    const dark = new T.Color(css("--card")).getHSL({ h: 0, s: 0, l: 0 }).l < 0.5;
    for (const [m, token] of mats) {
      m.color.setStyle(css(Array.isArray(token) ? token[+dark] : token));
      if (glowing.has(m)) m.emissive.copy(m.color);
    }
    for (const n of [
      "--card",
      "--ink",
      "--ink-soft",
      "--line-strong",
      "--success",
      "--attention",
      "--attention-ink",
      "--mark",
      "--mark-teal",
      "--mark-surface",
      "--mark-fill-pressed",
      "--neutral-800",
      "--neutral-0",
    ])
      C[n] = css(n);
    shade.emissive.setStyle(C["--mark"]);
    glow.color.setStyle(C["--mark"]);
    bulb.color.setStyle(C["--mark"]);
    alarm.color.setStyle(C["--attention"]);
    sky.intensity = dark ? 2.2 : 1.7;
    sun.intensity = dark ? 2.4 : 1.75;
    ground.material.opacity = dark ? 0.5 : 0.16;
    C.night = css(dark ? "--neutral-0" : "--neutral-900");
    C.day = css(dark ? "--neutral-900" : "--neutral-0");
    paintArt();
    lastChart = "";
    wake();
  }
  const hills = (
    x: CanvasRenderingContext2D,
    w: number,
    hh: number,
    sun: string,
    near: string,
    far: string
  ) => {
    x.fillStyle = sun;
    x.beginPath();
    x.arc(w * 0.66, hh * 0.42, hh * 0.17, 0, 7);
    x.fill();
    x.fillStyle = far;
    x.beginPath();
    x.moveTo(0, hh * 0.72);
    x.lineTo(w * 0.3, hh * 0.36);
    x.lineTo(w * 0.62, hh * 0.8);
    x.lineTo(w * 0.82, hh * 0.56);
    x.lineTo(w, hh * 0.74);
    x.lineTo(w, hh);
    x.lineTo(0, hh);
    x.fill();
    x.fillStyle = near;
    x.beginPath();
    x.moveTo(0, hh * 0.86);
    x.quadraticCurveTo(w * 0.4, hh * 0.66, w, hh * 0.9);
    x.lineTo(w, hh);
    x.lineTo(0, hh);
    x.fill();
  };
  function paintArt() {
    art.forEach(({ x, t }, i) => {
      x.fillStyle = [C["--mark-surface"], C["--mark-teal"], C["--mark"]][i];
      x.fillRect(0, 0, 220, 170);
      if (i === 0)
        hills(x, 220, 170, C["--mark"], C["--success"], C["--mark-teal"]);
      if (i === 1) {
        x.fillStyle = C.day;
        x.beginPath();
        x.moveTo(110, 24);
        x.lineTo(110, 112);
        x.lineTo(56, 112);
        x.fill();
        x.beginPath();
        x.moveTo(120, 44);
        x.lineTo(120, 112);
        x.lineTo(160, 112);
        x.fill();
        x.fillRect(50, 122, 118, 14);
      }
      if (i === 2) {
        x.fillStyle = C.night;
        x.beginPath();
        x.arc(110, 66, 30, 0, 7);
        x.fill();
        x.beginPath();
        x.arc(110, 172, 62, 0, 7);
        x.fill();
      }
      t.needsUpdate = true;
    });
    for (const [{ x, t }, words] of labels) {
      x.fillStyle = C["--card"];
      x.fillRect(0, 0, 256, 80);
      x.fillStyle = C["--ink"];
      x.font = `600 50px ${family}`;
      x.textAlign = "center";
      x.fillText(words, 128, 58);
      t.needsUpdate = true;
    }
    lastFilm = lastTerm = "";
  }
  let lastFilm = "",
    lastTerm = "";
  function paintFilm(on: number) {
    const key = on.toFixed(2);
    if (key === lastFilm) return;
    lastFilm = key;
    const { x, t } = film;
    x.fillStyle = C.night;
    x.fillRect(0, 0, 640, 360);
    x.globalAlpha = on;
    x.fillStyle = C["--mark-fill-pressed"];
    x.fillRect(0, 34, 640, 292);
    x.save();
    x.beginPath();
    x.rect(0, 34, 640, 292);
    x.clip();
    hills(x, 640, 340, C["--mark"], C.night, C["--mark-teal"]);
    x.restore();
    x.globalAlpha = 1 - on;
    x.fillStyle = C.day;
    x.beginPath();
    x.moveTo(285, 135);
    x.lineTo(285, 225);
    x.lineTo(362, 180);
    x.fill();
    x.globalAlpha = 1;
    t.needsUpdate = true;
  }
  function paintTerm(on: number) {
    const key = on.toFixed(2);
    if (key === lastTerm) return;
    lastTerm = key;
    const { x, t } = term;
    x.fillStyle = C.night;
    x.fillRect(0, 0, 640, 400);
    x.globalAlpha = clamp(on * 2, 0, 1);
    x.fillStyle = C["--mark-teal"];
    x.fillRect(0, 0, 640, 400);
    x.fillStyle = C.night;
    x.fillRect(56, 48, 528, 304);
    x.fillStyle = C.day;
    x.fillRect(56, 48, 528, 34);
    const rows = [300, 420, 210, 360, 130];
    rows.forEach((w, i) => {
      const n = clamp(on * 7 - 2 - i, 0, 1);
      x.fillStyle = i % 2 ? C.day : C["--mark"];
      x.fillRect(84, 112 + i * 46, w * n, 16);
    });
    x.globalAlpha = 1;
    t.needsUpdate = true;
  }
  let lastChart = "";
  function paintChart(phase: number, bad: number) {
    const key = phase.toFixed(2) + bad.toFixed(2);
    if (key === lastChart) return;
    lastChart = key;
    const { x, t } = screen;
    x.fillStyle = C["--card"];
    x.fillRect(0, 0, 640, 420);
    const down = bad > 0.5;
    x.fillStyle = down ? C["--attention-ink"] : C["--ink"];
    x.font = `700 50px ${family}`;
    x.fillText(down ? "One thing is down" : "All good", 34, 74);
    x.strokeStyle = C["--line-strong"];
    x.lineWidth = 2;
    for (let y = 140; y < 350; y += 65) {
      x.beginPath();
      x.moveTo(34, y);
      x.lineTo(606, y);
      x.stroke();
    }
    x.strokeStyle = down ? C["--attention"] : C["--success"];
    x.lineWidth = 9;
    x.lineJoin = "round";
    x.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = i / 60,
        wave =
          Math.sin(a * 13 + phase) * 13 + Math.sin(a * 29 + phase * 1.7) * 8,
        spike = bad * 165 * Math.exp(-(((a - 0.72) / 0.09) ** 2));
      x.lineTo(34 + a * 572, 285 + wave - spike);
    }
    x.stroke();
    t.needsUpdate = true;
  }

  // ---- Motion: every value eases to a target; drawing stops when all have arrived
  const rooms = Object.fromEntries(ROOM_IDS.map((r) => [r, 0])) as Record<
    RoomId,
    number
  >;
  const S = { lid: 0, x: 0, y: 0, z: 0, r: 4, yaw: 0.62, pitch: 0.4, ...rooms },
    to = { ...S };
  const KEYS = Object.keys(S) as (keyof typeof S)[];
  let phase = 0,
    raf = 0,
    last = 0,
    seen = true,
    dragging = false,
    gone = false;
  const clamp = (v: number, a: number, b: number) =>
      Math.min(b, Math.max(a, v)),
    ease = (v: number) => v * v * (3 - 2 * v);
  function goto(v: HomelabView) {
    view = v;
    const o = v === "closed" || v === "all" ? null : at[v];
    to.lid = v === "closed" ? 0 : 1;
    if (o) {
      to.x = o[0];
      to.y = 0.72;
      to.z = o[1] - 0.1;
      to.r = 1.75;
      to.yaw = 0.42;
      to.pitch = 0.62;
    } else if (v === "all") {
      to.x = 0;
      to.y = 0.45;
      to.z = 0;
      to.r = 4.2;
      to.yaw = 0.62;
      to.pitch = 0.8;
    } else {
      to.x = -0.5;
      to.y = 1.45;
      to.z = -1;
      to.r = 4.7;
      to.yaw = 0.5;
      to.pitch = 0.36;
    }
    wake();
  }
  const tags = {} as Record<RoomId, HTMLSpanElement>;
  for (const r of ROOM_IDS) {
    const e = document.createElement("span");
    e.textContent = ROOMS[r].name;
    e.setAttribute("aria-hidden", "true");
    stage.append(e);
    tags[r] = e;
  }
  const v3 = new T.Vector3();
  function draw() {
    const w = stage.clientWidth,
      hh = stage.clientHeight;
    const L = ease(clamp(S.lid, 0, 1));
    lid.position.y = L * 3.2;
    lidMats.forEach((m) => {
      m.opacity = 1 - clamp(L * 1.5 - 0.3, 0, 1);
    });
    lid.visible = L < 0.86;
    lid.traverse((o) => {
      o.castShadow = L < 0.4;
    });
    bulb.intensity = S.house * 8;
    shade.emissiveIntensity = S.house * 0.9;
    glow.intensity = S.movies * 4;
    paintFilm(S.movies);
    paintTerm(S.desktop);
    prints.forEach(({ g, from, to }, i) => {
      const q = ease(clamp(S.photos * 2.6 - i * 0.3, 0, 1)),
        v = from.map((a, n) => a + (to[n] - a) * q);
      g.position.set(v[0], v[1] + Math.sin(q * Math.PI) * 0.5, v[2]);
      g.rotation.y = v[3];
    });
    paintChart(phase, S.health);
    alarm.intensity = S.health * 5;
    lights[2].color.setStyle(
      S.health > 0.5 ? C["--attention"] : C["--success"]
    );
    lights[2].emissive.copy(lights[2].color);
    linkM.forEach((g, i) => {
      g.scale.x = Math.max(0.001, ease(clamp(S.workshop * 4 - i * 0.4, 0, 1)));
      g.visible = g.scale.x > 0.01;
    });
    nodeM.forEach((n, i) => {
      n.scale.y = i
        ? 0.3 + 0.7 * ease(clamp(S.workshop * 4 - i * 0.4, 0, 1))
        : 1;
    });
    const vf = (cam.fov * Math.PI) / 360,
      hf = Math.atan((Math.tan(vf) * w) / hh),
      dist = S.r / Math.sin(Math.min(vf, hf));
    cam.aspect = w / hh;
    cam.updateProjectionMatrix();
    cam.position.set(
      S.x + Math.sin(S.yaw) * Math.cos(S.pitch) * dist,
      S.y + Math.sin(S.pitch) * dist,
      S.z + Math.cos(S.yaw) * Math.cos(S.pitch) * dist
    );
    cam.lookAt(S.x, S.y, S.z);
    cam.updateMatrixWorld();
    for (const r of ROOM_IDS) {
      v3.set(at[r][0], 1.95, at[r][1] - 0.3).project(cam);
      const e = tags[r];
      e.style.transform = `translate(${(((v3.x + 1) / 2) * w).toFixed(1)}px, ${(((1 - v3.y) / 2) * hh).toFixed(1)}px) translate(-50%, -50%)`;
      e.toggleAttribute("data-on", view === "all" && S.lid > 0.9);
    }
    renderer.render(scene, cam);
  }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    let busy = dragging;
    for (const r of ROOM_IDS) to[r] = +on[r];
    for (const key of KEYS) {
      const gap = to[key] - S[key];
      if (still.matches || Math.abs(gap) < 0.0015) S[key] = to[key];
      else {
        S[key] +=
          gap *
          (1 -
            Math.exp(
              -dt *
                (key === "workshop" || key === "photos" || key === "desktop"
                  ? 1.6
                  : key === "yaw" && dragging
                    ? 25
                    : 4.5)
            ));
        busy = true;
      }
    }
    if (view === "health" && !still.matches) {
      phase += dt * 1.3;
      busy = true;
    }
    draw();
    if (busy && seen) wake();
  }
  function wake() {
    if (!raf && !gone) {
      if (performance.now() - last > 100) last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  // ---- Turning and tapping. Sideways drags turn the box; up and down still scrolls the page.
  let down: {
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    moved: boolean;
  } | null = null;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) return;
      down = {
        x: e.clientX,
        y: e.clientY,
        yaw: to.yaw,
        pitch: to.pitch,
        moved: false,
      };
      canvas.setPointerCapture(e.pointerId);
    },
    { signal }
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!down || !e.isPrimary) return;
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) > 6) {
        down.moved = dragging = true;
      }
      if (down.moved) {
        to.yaw = clamp(down.yaw - dx * 0.008, -0.75, 1.75);
        if (e.pointerType === "mouse")
          to.pitch = clamp(down.pitch + dy * 0.005, 0.25, 1.25);
        wake();
      }
    },
    { signal }
  );
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -0.7);
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!down || !e.isPrimary) return;
      const tap = !down.moved;
      down = null;
      dragging = false;
      if (!tap) return;
      if (view === "closed") return onPick(null);
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - b.left) / b.width) * 2 - 1,
          1 - ((e.clientY - b.top) / b.height) * 2
        ),
        cam
      );
      const hit = ray.intersectObjects(
        ROOM_IDS.map((r) => G[r]),
        true
      )[0];
      let r: RoomId | undefined;
      if (hit) {
        let o: T.Object3D | null = hit.object;
        while (o && !r) {
          r = ROOM_IDS.find((n) => G[n] === o);
          o = o.parent;
        }
      } else if (
        ray.ray.intersectPlane(plane, v3) &&
        Math.abs(v3.x) < 3.4 &&
        Math.abs(v3.z) < 3.4
      )
        r = ROOM_IDS.reduce((a, n) =>
          Math.hypot(v3.x - at[n][0], v3.z - at[n][1]) <
          Math.hypot(v3.x - at[a][0], v3.z - at[a][1])
            ? n
            : a
        );
      if (r) onPick(r);
    },
    { signal }
  );
  canvas.addEventListener(
    "pointercancel",
    () => {
      down = null;
      dragging = false;
    },
    { signal }
  );

  const size = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    wake();
  };
  const sizes = new ResizeObserver(size);
  sizes.observe(stage);
  const visible = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  visible.observe(stage);
  const themed = new MutationObserver(theme);
  themed.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme, {
    signal,
  });
  document.fonts?.ready.then(() => {
    if (gone) return;
    paintArt();
    lastChart = "";
    wake();
  });
  size();
  theme();
  goto("closed");
  Object.assign(S, to);
  draw(); // now, so the still it replaces never gives way to a blank stage
  return {
    go: goto,
    set(room, value) {
      on[room] = value;
      wake();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      listeners.abort();
      sizes.disconnect();
      visible.disconnect();
      themed.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      probe.remove();
      for (const r of ROOM_IDS) tags[r].remove();
    },
  };
}
