"use client";

import { useEffect, useRef, useState } from "react";

/* A quadcopter modelled in three dimensions and drawn into the console's own
   character grid as an isometric illustration: the hull, canopy, arms, motor
   cans and skids are solids whose forward-facing panels are outlined, the top
   panels are hatched, and the rotors are ellipses drawn in the rotor plane.
   The craft turns on a slow turntable and its rotors spin. */

type V = [number, number, number];

type Face = {
  pts: V[];
  normal: V;
  part: number;
};

const TICK = 70;

/* Two drawings of the same craft. The wide one has room for the haze inside
   the rotor discs; the narrow one is the same isometric at a coarser scale, so
   it fits a phone without being cropped or shrunk to a smear. */
type Profile = {
  w: number;
  h: number;
  col: number;
  row: number;
  lift: number;
  disc: number;
  haze: boolean;
  plan: boolean;
  stroke: number;
  shadow: number;
};

/* a phone cannot show a 96 column isometric: shrink it and the drawing turns
   to mush. It gets the plan view instead, drawn from the same model and big
   enough to read, which is how the craft was drawn before. */
const WIDE: Profile = {
  w: 96,
  h: 24,
  col: 30,
  row: 7.4,
  lift: 14,
  disc: 0.36,
  haze: true,
  plan: false,
  stroke: 2,
  shadow: 0.62,
};

const NARROW: Profile = {
  w: 46,
  h: 26,
  col: 15,
  row: 9,
  lift: 22,
  disc: 0.36,
  haze: true,
  plan: true,
  stroke: 1,
  shadow: 0.12,
};

/* isometric: one character cell across is 2 cells down on a 26 degree line */
let W = WIDE.w;
let H = WIDE.h;
let COL = WIDE.col;
let ROW = WIDE.row;
let LIFT = WIDE.lift;
let DISC = WIDE.disc;
let HAZE = WIDE.haze;
let PLAN = WIDE.plan;
let STROKE = WIDE.stroke;
let SHADOW_Y = WIDE.shadow;
let HAZE_DIV = 2;

function applyProfile(profile: Profile) {
  W = profile.w;
  H = profile.h;
  COL = profile.col;
  ROW = profile.row;
  LIFT = profile.lift;
  DISC = profile.disc;
  HAZE = profile.haze;
  PLAN = profile.plan;
  STROKE = profile.stroke;
  SHADOW_Y = profile.shadow;
  HAZE_DIV = 2;
}

const FILL = 1;
const AMBER = 2;
const GREEN = 3;
const RING = 4;
const SHADOW = 5;

const CLASS_NAME: Record<number, string> = {
  [FILL]: "ascii__craft",
  [AMBER]: "ascii__led-a",
  [GREEN]: "ascii__led-g",
  [RING]: "ascii__ring",
  [SHADOW]: "ascii__shadow",
};

const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- vectors -- */

function sub(a: V, b: V): V {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: V, b: V): V {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function unit(a: V): V {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
}

function dot(a: V, b: V) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function centreOf(pts: V[]): V {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
    z += p[2];
  }
  const n = pts.length || 1;
  return [x / n, y / n, z / n];
}

/* the corner the camera sits in: high, and to the left-front of the craft */
const VIEW = unit([0.55, 0.78, 0.62]);

/* --------------------------------------------------------------- geometry -- */

function wall(pts: V[], centre: V, part: number): Face {
  const mid = centreOf(pts);
  let n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
  if (dot(n, sub(mid, centre)) < 0) n = [-n[0], -n[1], -n[2]];
  return { pts, normal: unit(n), part };
}

function cap(pts: V[], part: number): Face {
  return { pts, normal: [0, 1, 0], part };
}

function box(centre: V, size: V, part: number, yaw = 0): Face[] {
  const [sx, sy, sz] = size;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const pts: V[] = [];
  for (let i = 0; i < 8; i += 1) {
    const x = i & 4 ? sx / 2 : -sx / 2;
    const y = i & 2 ? sy / 2 : -sy / 2;
    const z = i & 1 ? sz / 2 : -sz / 2;
    pts.push([x * c + z * s + centre[0], y + centre[1], -x * s + z * c + centre[2]]);
  }
  const quads = [
    [4, 5, 7, 6],
    [0, 2, 3, 1],
    [2, 6, 7, 3],
    [0, 1, 5, 4],
    [1, 3, 7, 5],
    [0, 4, 6, 2],
  ];
  return quads.map((quad) => wall(quad.map((i) => pts[i]), centre, part));
}

function cylinder(centre: V, radius: number, height: number, part: number, sides = 14): Face[] {
  const faces: Face[] = [];
  const base: V[] = [];
  const top: V[] = [];
  for (let i = 0; i < sides; i += 1) {
    const a = (i / sides) * TAU;
    const x = centre[0] + Math.cos(a) * radius;
    const z = centre[2] + Math.sin(a) * radius;
    base.push([x, centre[1], z]);
    top.push([x, centre[1] + height, z]);
  }
  for (let i = 0; i < sides; i += 1) {
    const j = (i + 1) % sides;
    faces.push(wall([base[i], base[j], top[j], top[i]], centre, part));
  }
  faces.push(cap(top, part));
  return faces;
}

function frustum(
  centre: V,
  bottom: [number, number],
  top: [number, number],
  height: number,
  part: number,
): Face[] {
  const base: V[] = [
    [centre[0] - bottom[0] / 2, centre[1], centre[2] - bottom[1] / 2],
    [centre[0] + bottom[0] / 2, centre[1], centre[2] - bottom[1] / 2],
    [centre[0] + bottom[0] / 2, centre[1], centre[2] + bottom[1] / 2],
    [centre[0] - bottom[0] / 2, centre[1], centre[2] + bottom[1] / 2],
  ];
  const lid: V[] = [
    [centre[0] - top[0] / 2, centre[1] + height, centre[2] - top[1] / 2],
    [centre[0] + top[0] / 2, centre[1] + height, centre[2] - top[1] / 2],
    [centre[0] + top[0] / 2, centre[1] + height, centre[2] + top[1] / 2],
    [centre[0] - top[0] / 2, centre[1] + height, centre[2] + top[1] / 2],
  ];
  const mid: V = [centre[0], centre[1] + height / 2, centre[2]];
  const faces: Face[] = [];
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    faces.push(wall([base[i], base[j], lid[j], lid[i]], mid, part));
  }
  faces.push(cap(lid, part));
  return faces;
}

/* --------------------------------------------------------------- the craft -- */

const HUB = 0.68;

type Craft = {
  faces: Face[];
  rotors: { c: V; spin: number }[];
  leds: { p: V; kind: number }[];
};

function buildCraft(t: number): Craft {
  const yaw = t * 0.045;
  const bob = 0.05 * Math.sin(t * 0.22);
  const faces: Face[] = [];
  const rotors: { c: V; spin: number }[] = [];

  faces.push(...box([0, 0.02, 0.02], [0.36, 0.1, 0.54], 2));
  faces.push(...frustum([0, 0.12, 0.02], [0.32, 0.46], [0.2, 0.3], 0.1, 3));

  const spin = t * 0.45;
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const hx = Math.sin(a) * HUB;
    const hz = Math.cos(a) * HUB;

    faces.push(...box([hx / 2, 0.025, hz / 2], [0.09, 0.045, 0.96], 10 + i, a));
    faces.push(...cylinder([hx, 0.05, hz], 0.085, 0.085, 20 + i));
    faces.push(...cylinder([hx, 0.135, hz], 0.036, 0.045, 30 + i, 8));

    rotors.push({ c: [hx, 0.25, hz], spin: spin + i * 0.8 });
  }

  const leds = [
    { p: [0.42, 0.095, 0.42] as V, kind: AMBER },
    { p: [-0.42, 0.095, 0.42] as V, kind: GREEN },
  ];

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const turn = (p: V): V => [p[0] * cy + p[2] * sy, p[1], -p[0] * sy + p[2] * cy];
  const place = (p: V): V => {
    const q = turn(p);
    return [q[0], q[1] + bob, q[2]];
  };

  return {
    faces: faces.map((face) => ({
      ...face,
      normal: unit(turn(face.normal)),
      pts: face.pts.map(place),
    })),
    rotors: rotors.map((rotor) => ({ c: place(rotor.c), spin: rotor.spin })),
    leds: leds.map((led) => ({ p: place(led.p), kind: led.kind })),
  };
}

/* -------------------------------------------------------------- projection -- */

type Spot = { x: number; y: number; d: number };

function iso(p: V): Spot {
  if (PLAN) {
    /* straight down: the craft keeps its true plan, and height only decides
       what is drawn on top of what */
    return {
      x: W / 2 + p[0] * COL,
      y: H / 2 - p[2] * ROW - p[1] * LIFT,
      d: p[1] + (p[0] + p[2]) * 0.02,
    };
  }
  return {
    x: W / 2 + (p[0] - p[2]) * COL,
    y: H / 2 + 1 + (p[0] + p[2]) * ROW - p[1] * LIFT,
    d: p[0] + p[1] + p[2],
  };
}

/* --------------------------------------------------------------- drawing -- */

type Grid = { ch: string[]; cls: number[]; d: Float64Array };

function blank(): Grid {
  return {
    ch: new Array<string>(W * H).fill(" "),
    cls: new Array<number>(W * H).fill(0),
    d: new Float64Array(W * H).fill(-Infinity),
  };
}

/* one cell, or two side by side: a line drawn one cell wide reads as a row of
   dots at this type size, so the strokes of the drawing are two cells wide */
function put(grid: Grid, x: number, y: number, d: number, ch: string, cls: number, wide = false) {
  const cx = Math.round(x);
  const cy = Math.round(y);
  for (let k = 0; k < (wide ? 2 : 1); k += 1) {
    const ax = cx + k;
    if (ax < 0 || ax >= W || cy < 0 || cy >= H) continue;
    const i = cy * W + ax;
    const dd = d - k * 0.001;
    if (dd < grid.d[i]) continue;
    grid.d[i] = dd;
    grid.ch[i] = ch;
    grid.cls[i] = cls;
  }
}

/* a solid panel: it takes the cell away from anything already there that is
   further from the camera, and leaves it dark */
function triFill(grid: Grid, a: Spot, b: Spot, c: Spot) {
  const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
  const maxX = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
  const minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
  const area = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
  if (Math.abs(area) < 1e-9) return;
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const w0 = ((b.x - px) * (c.y - py) - (c.x - px) * (b.y - py)) / area;
      if (w0 < 0) continue;
      const w1 = ((c.x - px) * (a.y - py) - (a.x - px) * (c.y - py)) / area;
      if (w1 < 0) continue;
      const w2 = 1 - w0 - w1;
      if (w2 < 0) continue;
      put(grid, x, y, w0 * a.d + w1 * b.d + w2 * c.d, " ", 0);
    }
  }
}

function line(grid: Grid, a: Spot, b: Spot, ch: string, cls: number, bias = 0) {
  const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const k = i / steps;
    put(
      grid,
      a.x + (b.x - a.x) * k,
      a.y + (b.y - a.y) * k,
      a.d + (b.d - a.d) * k + bias,
      ch,
      cls,
      STROKE > 1,
    );
  }
}

/* the rotor is a blurred disc: a rim, a fainter ring, and a haze of dots
   between them, which is what a turning prop looks like in a photograph */
function disc(grid: Grid, c: V, radius: number) {
  const steps = 200;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * TAU;
    const p = iso([c[0] + Math.cos(a) * radius, c[1], c[2] + Math.sin(a) * radius]);
    put(grid, p.x, p.y, p.d + 0.03, "@", RING, STROKE > 1);
  }
  const corners = [
    iso([c[0] + radius, c[1], c[2]]),
    iso([c[0] - radius, c[1], c[2]]),
    iso([c[0], c[1], c[2] + radius]),
    iso([c[0], c[1], c[2] - radius]),
  ];
  const left = Math.min(...corners.map((p) => p.x));
  const right = Math.max(...corners.map((p) => p.x));
  const top = Math.min(...corners.map((p) => p.y));
  const bottom = Math.max(...corners.map((p) => p.y));
  if (!HAZE) return;
  for (let y = Math.round(top); y <= Math.round(bottom); y += 1) {
    for (let x = Math.round(left); x <= Math.round(right); x += 1) {
      if ((x + y) % HAZE_DIV !== 0) continue;
      const back = invert(x, y, c);
      if (!back) continue;
      const r = Math.hypot(back[0] - c[0], back[2] - c[2]) / radius;
      if (r > 0.95) continue;
      const p = iso(back);
      put(grid, x, y, p.d + 0.028, r > 0.7 ? ":" : ".", RING);
    }
  }
}

/* undoes the isometric shear for a cell on a horizontal plane at height c[1] */
function invert(x: number, y: number, c: V): V | null {
  if (PLAN) {
    const px = (x - W / 2) / COL;
    const pz = (H / 2 - c[1] * LIFT - y) / ROW;
    return [px, c[1], pz];
  }
  const u = (x - W / 2) / COL;
  const v = (y - (H / 2 + 1) + c[1] * LIFT) / ROW;
  return [(u + v) / 2, c[1], (v - u) / 2];
}

function ellipse(
  grid: Grid,
  c: V,
  radius: number,
  ch: string,
  cls: number,
  bias = 0,
) {
  const steps = 160;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * TAU;
    const p = iso([c[0] + Math.cos(a) * radius, c[1], c[2] + Math.sin(a) * radius]);
    put(grid, p.x, p.y, p.d + bias, ch, cls, STROKE > 1);
  }
}

type Cell = { ch: string; cls: number };

type Frame = { cells: Cell[]; w: number; h: number };

function render(t: number, narrow: boolean): Frame {
  applyProfile(narrow ? NARROW : WIDE);
  const grid = blank();
  const craft = buildCraft(t);

  /* the shadow on the floor: an ellipse of dots a little way below */
  ellipse(grid, [0, -SHADOW_Y, 0], 0.78, ".", SHADOW);

  /* the top panels carry the drawing: each one is laid down as a solid before
     its outline goes on, so a panel hides whatever passes underneath it and the
     middle of the frame stays readable */
  const tops = craft.faces
    .filter((face) => face.normal[1] > 0.5)
    .map((face) => ({ face, d: centreOf(face.pts)[0] + centreOf(face.pts)[1] + centreOf(face.pts)[2] }))
    .sort((a, b) => a.d - b.d);

  for (const { face } of tops) {
    const pts = face.pts.map(iso);
    for (let i = 1; i < pts.length - 1; i += 1) {
      triFill(grid, pts[0], pts[i], pts[i + 1]);
    }
    const ch = face.pts.length > 4 ? "*" : "#";
    for (let i = 0; i < pts.length; i += 1) {
      line(grid, pts[i], pts[(i + 1) % pts.length], ch, FILL, 0.002);
    }
  }

  /* rotors: a blurred disc, with three blades turning inside it */
  for (const rotor of craft.rotors) {
    disc(grid, rotor.c, DISC);
    for (let i = 0; i < 3; i += 1) {
      const a = rotor.spin + (i * TAU) / 3;
      const p = iso([
        rotor.c[0] + Math.cos(a) * DISC * 0.94,
        rotor.c[1],
        rotor.c[2] + Math.sin(a) * DISC * 0.94,
      ]);
      line(grid, iso(rotor.c), p, "-", RING, 0.032);
    }
  }

  for (const led of craft.leds) {
    const p = iso(led.p);
    /* the markers sit on the arms, so they are lifted clear of the disc haze */
    put(grid, p.x, p.y, p.d + 0.6, "*", led.kind);
  }

  return { cells: cellsOf(grid), w: W, h: H };
}

function cellsOf(grid: Grid): Cell[] {
  const cells: Cell[] = new Array(W * H);
  for (let i = 0; i < W * H; i += 1) cells[i] = { ch: grid.ch[i] || " ", cls: grid.cls[i] };
  return cells;
}

/* ------------------------------------------------------------------- view -- */

type Run = { text: string; cls: number };

function runsOf(grid: Cell[], y: number, width: number): Run[] {
  const runs: Run[] = [];
  for (let x = 0; x < width; x += 1) {
    const i = y * width + x;
    const cls = grid[i].cls;
    const ch = grid[i].ch;
    const last = runs[runs.length - 1];
    if (last && last.cls === cls) last.text += ch;
    else runs.push({ text: ch, cls });
  }
  while (runs.length > 0 && runs[runs.length - 1].cls === 0) runs.pop();
  return runs;
}

export default function AsciiUav() {
  const [t, setT] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [narrow, setNarrow] = useState(false);

  /* the phone gets the coarse drawing, which fits without cropping */
  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const apply = () => setNarrow(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = boxRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: "80px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setT((n) => n + 1), TICK);
    return () => window.clearInterval(id);
  }, [visible]);

  const frame = render(t, narrow);

  return (
    <figure className="ascii" ref={boxRef}>
      <pre className="ascii__art ascii__anim" aria-hidden="true">
        {Array.from({ length: frame.h }, (_, y) => (
          <span key={y} className="ascii__row">
            {runsOf(frame.cells, y, frame.w).map((run, i) => (
              <span key={i} className={CLASS_NAME[run.cls]}>
                {run.text}
              </span>
            ))}
          </span>
        ))}
      </pre>
      <span className="sr-only">
        An animated three-dimensional character drawing of a quadcopter, turning
        slowly with its rotors spinning.
      </span>
    </figure>
  );
}
