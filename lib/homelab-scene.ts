// The 3D homelab on /projects/homelab: a mini PC with its lid off, whose rooms
// move in and out as the timeline moves. Plain three.js, loaded only by
// components/homelab-timeline.tsx, which owns the words, the slider and the
// order things happen in. This file only draws the world it is shown, and says
// when a room is tapped.
//
// It draws a frame only while something is moving, so an idle page costs
// nothing. Units: the box is 6 wide; y is up; the front faces +z.
import * as T from "three";
import {
  NAMED,
  ROOM_IDS,
  type Named,
  type RoomId,
} from "@/lib/homelab-chapters";

/** A design token, or a pair of [light theme, dark theme] tokens. */
type Token = string | [string, string];
type Drawn = {
  x: CanvasRenderingContext2D;
  t: T.CanvasTexture;
  m: T.MeshBasicMaterial;
};

/** Everything the model can show. Each value eases to what it is given. */
export interface World {
  /** Where the camera looks: the whole box, a part of it, or inside a room. */
  shot: "whole" | "today" | "phone" | "dark" | "left" | "right" | RoomId;
  /** Rooms in the box, and rooms with power. */
  rooms: RoomId[];
  lit: RoomId[];
  labels: Named[];
  plugged: boolean;
  /** The box and the drive have power. */
  box: boolean;
  driveOn: boolean;
  night: boolean;
  drive: boolean;
  phone: "away" | "blank" | "message";
  parcel: boolean;
}

export interface HomelabScene {
  show(world: World): void;
  /** Opens the room at a point on the screen, as a tap there does. */
  tap(x: number, y: number): void;
  dispose(): void;
}

export function createHomelabScene(
  stage: HTMLElement,
  {
    first,
    names,
    onPick,
  }: {
    /** What it shows from its first frame. */
    first: World;
    /** The names over the model; this file only places them. */
    names: Record<Named, HTMLElement>;
    onPick: (room: RoomId) => void;
  }
): HomelabScene {
  const listeners = new AbortController(),
    { signal } = listeners;
  let world = first;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  stage.append(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "A 3D model of a mini PC with its lid off. Small rooms move in and out as the timeline moves. The words beside it tell the same story."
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
  };
  const shade = mat("--mark-surface", {
    emissive: "white",
    emissiveIntensity: 0,
  });
  const eyes = mat("--mark", { emissive: "white", emissiveIntensity: 0.5 });
  const led = mat("--mark", { emissive: "white", emissiveIntensity: 0.8 });
  const driveLed = mat("--success", {
    emissive: "white",
    emissiveIntensity: 0,
  });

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

  // ---- Beside it: the drive, a power strip, the plug, a parcel and a phone
  const wire = (points: number[][], m: T.Material) =>
    put(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          points.map(([x, y, z]) => new T.Vector3(x, y, z))
        ),
        48,
        0.055,
        8
      ),
      m,
      scene
    );
  const drive = new T.Group();
  drive.position.set(4.35, 0, 0.9);
  scene.add(drive);
  box(1.5, 0.5, 2.3, M.deep, drive, 0, 0, 0, 0.12);
  box(0.9, 0.07, 0.05, driveLed, drive, 0, 0.22, 1.15, 0.02).castShadow = false;
  const driveLight = new T.PointLight("white", 0, 3, 1.6);
  driveLight.position.set(0, 0.4, 1.7);
  drive.add(driveLight);
  const driveWire = wire(
    [
      [1.35, 0.5, 3],
      [1.4, 0.4, 3.4],
      [2.3, 0.06, 3.75],
      [3.8, 0.06, 3.3],
      [4, 0.2, 2.4],
      [4, 0.25, 2],
    ],
    M.deep
  );

  const strip = new T.Group();
  strip.position.set(-3.1, 0, 4.7);
  strip.rotation.y = 0.25;
  scene.add(strip);
  box(2, 0.3, 0.8, M.pale, strip, 0, 0, 0, 0.1);
  for (const x of [-0.55, 0.1])
    for (const s of [-0.08, 0.08])
      box(0.04, 0.01, 0.18, M.dark, strip, x + s, 0.3, 0, 0.004);
  box(0.2, 0.02, 0.34, led, strip, 0.72, 0.3, 0, 0.01);

  const plug = new T.Group();
  scene.add(plug);
  box(0.42, 0.4, 0.42, M.dark, plug, 0, 0.02, 0, 0.08);
  for (const s of [-0.08, 0.08])
    box(0.035, 0.22, 0.13, M.soft, plug, s, -0.18, 0, 0.01);
  let cord: T.Mesh | null = null,
    cordAt = -1;
  // In the strip, or pulled out and dropped beside it, with its cord following.
  function movePlug(out: number) {
    if (cord && Math.abs(out - cordAt) < 0.004) return;
    cordAt = out;
    const inStrip = [-3.6, 0.48, 4.83],
      onFloor = [-1.5, 0.06, 5.9],
      [x, y, z] = inStrip.map((v, i) => v + (onFloor[i] - v) * out);
    plug.position.set(x, y + Math.sin(out * Math.PI) * 1.3, z);
    plug.rotation.set(0, 0.25 + out * 0.8, out * 1.45);
    if (cord) {
      scene.remove(cord);
      cord.geometry.dispose();
    }
    const p = plug.position;
    cord = wire(
      [
        [-2.9, 0.3, 1.6],
        [-3.6, 0.2, 1.8],
        [-4.3, 0.06, 2.7],
        [-4.4 + out * 1.6, 0.06 + (1 - out) * 0.3, 3.9 + out * 0.3],
        [p.x - out * 0.5, p.y + 0.5 * (1 - out) + 0.1, p.z - 0.2],
        [p.x, p.y + 0.36 * (1 - out) + 0.1, p.z],
      ],
      M.dark
    );
  }

  const parcel = new T.Group();
  scene.add(parcel);
  box(0.95, 0.8, 0.95, M.rug, parcel, 0, 0, 0, 0.05);
  box(0.97, 0.82, 0.2, M.amber, parcel, 0, -0.01, 0, 0.03);

  const phone = new T.Group();
  phone.position.set(0.9, 0, 5.6);
  phone.rotation.y = 0.5;
  scene.add(phone);
  box(1.9, 0.12, 3.5, M.deep, phone, 0, 0, 0, 0.06);
  const glass = drawn(420, 720);
  panel(glass, 1.74, 3.3, phone, 0, 0.125, 0).rotation.x = -Math.PI / 2;
  const phoneLight = new T.PointLight("white", 0, 4, 1.6);
  phoneLight.position.set(0, 0.9, 0);
  phone.add(phoneLight);

  // ---- Rooms
  // Two rooms can share a spot when one moves out before the other moves in.
  const at: Record<RoomId, [number, number]> = {
    ai: [1.92, 1.45],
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

  // AI model: one big block that fills its room
  box(1.5, 1.05, 1.9, M.deep, G.ai, 0, 0, -0.1, 0.14);
  for (const x of [-0.24, 0.24])
    box(0.2, 0.3, 0.05, eyes, G.ai, x, 0.45, 0.85, 0.02).castShadow = false;
  box(0.8, 0.06, 0.05, M.dark, G.ai, 0, 0.22, 0.85, 0.02);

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
    g.position.set(
      Math.sin(i * 2.3) * 0.34,
      0.01 + i * 0.02,
      0.62 + Math.cos(i * 2.9) * 0.24
    );
    g.rotation.y = Math.sin(i * 1.9) * 0.8;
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
  nodes.forEach(([x, z, s], i) =>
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

  // Each room's own light, for the dark: a glowing floor and a lamp overhead
  const lamps = {} as Record<
    RoomId,
    { floor: T.MeshStandardMaterial; bulb: T.PointLight }
  >;
  for (const r of ROOM_IDS) {
    const floor = mat("--card", { emissive: "white", emissiveIntensity: 0 }),
      g = put(new T.PlaneGeometry(1.8, 2.8), floor, G[r], 0, 0.004, 0),
      bulb = new T.PointLight("white", 0, 3.2, 1.5);
    g.rotation.x = -Math.PI / 2;
    g.castShadow = false;
    bulb.position.set(0, 1.1, 0.3);
    G[r].add(bulb);
    lamps[r] = { floor, bulb };
  }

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
  const glowing = new Set([shade, eyes, led, driveLed, ...lights]);
  // next/font hashes the family name, so ask the page what it is called.
  const family = getComputedStyle(stage).fontFamily;
  let dark = false;
  function theme() {
    dark = new T.Color(css("--card")).getHSL({ h: 0, s: 0, l: 0 }).l < 0.5;
    for (const [m, token] of mats) {
      m.color.setStyle(css(Array.isArray(token) ? token[+dark] : token));
      if (glowing.has(m)) m.emissive.copy(m.color);
    }
    for (const n of [
      "--card",
      "--ink",
      "--line-strong",
      "--success",
      "--mark",
      "--mark-teal",
      "--mark-surface",
      "--mark-fill-pressed",
    ])
      C[n] = css(n);
    shade.emissive.setStyle(C["--mark"]);
    glow.color.setStyle(C["--mark"]);
    bulb.color.setStyle(C["--mark"]);
    driveLight.color.setStyle(C["--success"]);
    for (const r of ROOM_IDS) {
      lamps[r].floor.emissive.setStyle(C["--mark"]);
      lamps[r].bulb.color.setStyle(C["--mark"]);
    }
    ground.material.opacity = dark ? 0.5 : 0.16;
    C.night = css(dark ? "--neutral-0" : "--neutral-900");
    C.day = css(dark ? "--neutral-900" : "--neutral-0");
    paint();
    wake();
  }
  // Everything drawn with words or colours, for a new theme or font.
  function paint() {
    paintArt();
    paintPhone();
    paintChart();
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
  function paintPhone() {
    const { x, t } = glass;
    x.fillStyle = C.night;
    x.fillRect(0, 0, 420, 720);
    x.fillStyle = C["--mark"];
    x.beginPath();
    x.roundRect(20, 190, 380, 330, 40);
    x.fill();
    x.fillStyle = dark ? C.night : C.day; // the mark is pale in dark, deep in light
    x.textAlign = "center";
    x.font = `800 68px ${family}`;
    x.fillText("Homelab", 210, 300);
    x.font = `600 58px ${family}`;
    x.fillText("has gone", 210, 385);
    x.fillText("quiet", 210, 455);
    t.needsUpdate = true;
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
  function paintChart() {
    const { x, t } = screen;
    x.fillStyle = C["--card"];
    x.fillRect(0, 0, 640, 420);
    x.fillStyle = C["--ink"];
    x.font = `700 50px ${family}`;
    x.fillText("All good", 34, 74);
    x.strokeStyle = C["--line-strong"];
    x.lineWidth = 2;
    for (let y = 140; y < 350; y += 65) {
      x.beginPath();
      x.moveTo(34, y);
      x.lineTo(606, y);
      x.stroke();
    }
    x.strokeStyle = C["--success"];
    x.lineWidth = 9;
    x.lineJoin = "round";
    x.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = i / 60;
      x.lineTo(
        34 + a * 572,
        285 + Math.sin(a * 13) * 13 + Math.sin(a * 29) * 8
      );
    }
    x.stroke();
    t.needsUpdate = true;
  }

  // ---- Motion: every value eases to a target; drawing stops when all have arrived
  const zeros = Object.fromEntries(ROOM_IDS.map((r) => [r, 0])) as Record<
    RoomId,
    number
  >;
  // How far each room has moved in, how lit it is, and everything else.
  const here = { ...zeros },
    lit = { ...zeros };
  const S = {
    x: 0,
    y: 0,
    z: 0,
    r: 5,
    yaw: 0,
    pitch: 0,
    unplugged: 0,
    night: 0,
    box: 1,
    drive: 0,
    driveOn: 1,
    phone: 0,
    message: 0,
    parcel: 0,
  };
  const to = { ...S };
  type Key = keyof typeof S;
  // How fast each value arrives; the camera is slowest.
  const SPEED: Record<Key, number> = {
    x: 2.2,
    y: 2.2,
    z: 2.2,
    r: 2.2,
    yaw: 2.6,
    pitch: 2.6,
    unplugged: 5,
    night: 9,
    box: 9,
    drive: 5,
    driveOn: 9,
    phone: 6,
    message: 9,
    parcel: 1.6,
  };
  let raf = 0,
    last = 0,
    seen = true,
    dragging = false,
    gone = false;
  const clamp = (v: number, a: number, b: number) =>
      Math.min(b, Math.max(a, v)),
    ease = (v: number) => v * v * (3 - 2 * v);
  // Where the camera looks, how much it fits, and from where.
  const SHOTS: Partial<Record<World["shot"], number[]>> = {
    whole: [0.35, 0.1, 0.75, 4.6, 0.46, 0.8],
    today: [0.5, 0.1, 0.7, 4.3, 0.46, 0.8],
    dark: [0.45, 0.1, 1.9, 5, 0.42, 0.85],
    phone: [0.75, 0.1, 4.6, 2.9, 0.42, 0.95],
    left: [-1.6, 0.3, 0.1, 2.9, 0.42, 0.82],
    right: [1.2, 0.3, 0.1, 3, 0.42, 0.82],
  };
  for (const r of ROOM_IDS)
    SHOTS[r] = [at[r][0], 0.45, at[r][1] + 0.05, 1.75, 0.36, 0.88];
  function aim(shot: World["shot"]) {
    const [x, y, z, r, yaw, pitch] = SHOTS[shot]!;
    Object.assign(to, { x, y, z, r, yaw, pitch });
  }
  function show(next: World) {
    if (next.shot !== world.shot) aim(next.shot);
    if (!next.parcel) S.parcel = 0; // the next one starts from the beginning
    world = next;
    Object.assign(to, {
      unplugged: +!next.plugged,
      night: +next.night,
      box: +next.box,
      drive: +next.drive,
      driveOn: +next.driveOn,
      phone: +(next.phone !== "away"),
      message: +(next.phone === "message"),
      parcel: +next.parcel,
    });
    wake();
  }
  const v3 = new T.Vector3();
  function draw() {
    const w = stage.clientWidth,
      hh = stage.clientHeight;
    const day = 1 - S.night,
      size = (v: number) => Math.max(0.001, v); // three can't invert a zero scale
    sky.intensity = (dark ? 2.2 : 1.7) * (0.3 + 0.7 * day);
    sun.intensity = (dark ? 2.4 : 1.75) * (0.16 + 0.84 * day);
    for (const r of ROOM_IDS) {
      const on = here[r] * lit[r];
      G[r].scale.setScalar(size(here[r]));
      G[r].position.y = 0.27 + (1 - here[r]) * 2.4;
      lamps[r].floor.emissiveIntensity = on * S.night * 0.42;
      lamps[r].bulb.intensity = on * (0.3 + S.night * 3.2);
    }
    drive.visible = driveWire.visible = S.drive > 0.01;
    drive.scale.setScalar(size(S.drive));
    drive.position.x = 4.35 + (1 - S.drive) * 2;
    driveLight.intensity = S.drive * S.driveOn * S.night * 6;
    driveLed.emissiveIntensity = S.driveOn * 1.6;
    led.emissiveIntensity = S.box * 1.2;
    phone.visible = S.phone > 0.01;
    phone.scale.setScalar(size(S.phone));
    phone.position.z = 5.6 + (1 - S.phone) * 1.5;
    phoneLight.intensity = S.message * 16;
    glass.m.color.setScalar(S.message);
    movePlug(ease(clamp(S.unplugged, 0, 1)));
    const q = S.parcel;
    parcel.visible = q > 0.01 && q < 0.985;
    parcel.position.set(
      4.6 - 4.6 * q,
      0.1 + Math.sin(q * Math.PI) * 2.6 + q * 0.4,
      5 - 4 * q
    );
    parcel.rotation.y = 0.4 + q;
    parcel.scale.setScalar(size(Math.min(1, q * 8, (1 - q) * 5)));

    bulb.intensity = lit.house * 6;
    shade.emissiveIntensity = lit.house * 0.9;
    glow.intensity = lit.movies * 3;
    eyes.emissiveIntensity = lit.ai;
    paintFilm(lit.movies);
    paintTerm(lit.desktop);
    film.m.color.setScalar(0.15 + 0.85 * lit.movies);
    term.m.color.setScalar(0.15 + 0.85 * lit.desktop);
    screen.m.color.setScalar(0.04 + 0.96 * lit.health);
    for (const l of lights) l.emissiveIntensity = lit.health * 0.9;
    for (const { m } of [...art, ...labels.map(([d]) => d)])
      m.color.setScalar(0.12 + 0.88 * day + lit.photos * S.night * 0.7);
    linkM.forEach((g, i) => {
      g.scale.x = size(ease(clamp(lit.workshop * 4 - i * 0.4, 0, 1)));
      g.visible = g.scale.x > 0.01;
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
    for (const r of NAMED) {
      if (r === "drive") v3.set(4.35, 1.1, 0.9);
      // Names stand behind the back rooms and in front of the front ones, off
      // the things inside. Movies moves over and the desktop up, or the back
      // three would touch.
      else {
        const [x, z] = at[r],
          front = z > 0;
        v3.set(
          x - (r === "movies" ? 1.15 : 0),
          front ? 0.1 : r === "desktop" ? 2.15 : 1.7,
          z + (front ? 1.75 : -0.6)
        );
      }
      v3.project(cam);
      const left = clamp(((v3.x + 1) / 2) * w, 54, w - 54),
        top = clamp(((1 - v3.y) / 2) * hh, 18, hh - 18);
      names[r].style.transform =
        `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -50%)`;
      names[r].toggleAttribute("data-on", world.labels.includes(r));
    }
    renderer.render(scene, cam);
  }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    let busy = dragging;
    const toward = (now: number, goal: number, speed: number) => {
      const gap = goal - now;
      if (still.matches || Math.abs(gap) < 0.0015) return goal;
      busy = true;
      return now + gap * (1 - Math.exp(-dt * speed));
    };
    for (const key of Object.keys(S) as Key[])
      S[key] = toward(
        S[key],
        to[key],
        key === "yaw" && dragging ? 25 : SPEED[key]
      );
    for (const r of ROOM_IDS) {
      here[r] = toward(here[r], +world.rooms.includes(r), 6);
      // The workshop's map draws itself, so it comes on slowly.
      lit[r] = toward(
        lit[r],
        +world.lit.includes(r),
        r === "workshop" ? 2.5 : 9
      );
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
  function tap(cx: number, cy: number) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((cx - b.left) / b.width) * 2 - 1,
        1 - ((cy - b.top) / b.height) * 2
      ),
      cam
    );
    const hit = ray.intersectObjects(
      world.rooms.map((r) => G[r]),
      true
    )[0];
    let r: RoomId | undefined;
    if (hit) {
      let o: T.Object3D | null = hit.object;
      while (o && !r) {
        r = world.rooms.find((n) => G[n] === o);
        o = o.parent;
      }
    } else if (
      world.rooms.length &&
      ray.ray.intersectPlane(plane, v3) &&
      Math.abs(v3.x) < 3.4 &&
      Math.abs(v3.z) < 3.4
    )
      r = world.rooms.reduce((a, n) =>
        Math.hypot(v3.x - at[n][0], v3.z - at[n][1]) <
        Math.hypot(v3.x - at[a][0], v3.z - at[a][1])
          ? n
          : a
      );
    if (r) onPick(r);
  }
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!down || !e.isPrimary) return;
      const turned = down.moved;
      down = null;
      dragging = false;
      if (turned) return;
      tap(e.clientX, e.clientY);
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
    paint();
    wake();
  });
  size();
  theme();
  aim(first.shot);
  show(first);
  Object.assign(S, to);
  for (const r of ROOM_IDS) {
    here[r] = +first.rooms.includes(r);
    lit[r] = +first.lit.includes(r);
  }
  draw(); // now, so the still it replaces never gives way to a blank stage
  return {
    show,
    tap,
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
    },
  };
}
