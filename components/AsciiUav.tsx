"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* The console's drone, drawn in three dimensions. A solid model of the
   quadcopter turns above the console: every part is a few triangles, each
   frame is projected into the character grid with a depth buffer, and every
   cell takes the character of the part nearest to the viewer. The airframe
   stays the bright green solid with light ringed rotors it always was, and
   every frame is still nothing but the console's own characters. */

const TICK = 80;

/* Two grids: the console has room for a fine drawing on a desktop, but on a
   phone the same area holds far fewer characters, so the craft is redrawn on a
   coarser grid with bigger cells instead of shrinking into a smear. */
type Grid = { cols: number; rows: number; scale: number };

const WIDE: Grid = { cols: 100, rows: 28, scale: 33 };
const NARROW: Grid = { cols: 62, rows: 16, scale: 20 };
const NARROW_QUERY = "(max-width: 520px)";

const ELEVATION = 0.5;

type Vec3 = [number, number, number];
type Tri = { a: Vec3; b: Vec3; c: Vec3; tone: number };
type Run = { text: string; cls?: string };

/* tone: character and class. 1 the plate, 2 the rotor rims, 3 and 4 the
   marker lights, 5 the arms, 6 the blades, 7 the dim fittings. */
const INK: Record<number, [string, string]> = {
  1: ["#", "ascii__craft"],
  2: ["%", "ascii__hot"],
  3: ["o", "ascii__led-a"],
  4: ["o", "ascii__led-g"],
  5: ["+", "ascii__craft"],
  6: ["-", "ascii__hot"],
  7: ["+", "ascii__ridge"],
};

/* a box, optionally turned about the vertical, as twelve triangles */
function box(
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  tone: number,
  yaw = 0,
): Tri[] {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const corners: Vec3[] = [];
  for (const ix of [-1, 1]) {
    for (const iy of [-1, 1]) {
      for (const iz of [-1, 1]) {
        let x = ix * hx;
        let z = iz * hz;
        if (yaw !== 0) {
          const c = Math.cos(yaw);
          const s = Math.sin(yaw);
          const rx = x * c + z * s;
          z = -x * s + z * c;
          x = rx;
        }
        corners.push([x + cx, iy * hy + cy, z + cz]);
      }
    }
  }
  const faces = [
    [0, 1, 3, 2],
    [4, 6, 7, 5],
    [0, 4, 5, 1],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 5, 7, 3],
  ];
  const tris: Tri[] = [];
  for (const [a, b, c, d] of faces) {
    tris.push({ a: corners[a], b: corners[b], c: corners[c], tone });
    tris.push({ a: corners[a], b: corners[c], c: corners[d], tone });
  }
  return tris;
}

/* a flat annulus: the rim the blades turn inside */
function ring(
  cx: number,
  cy: number,
  cz: number,
  inner: number,
  outer: number,
  segments: number,
  tone: number,
): Tri[] {
  const tris: Tri[] = [];
  for (let s = 0; s < segments; s += 1) {
    const a0 = (s / segments) * Math.PI * 2;
    const a1 = ((s + 1) / segments) * Math.PI * 2;
    const inner0: Vec3 = [cx + Math.cos(a0) * inner, cy, cz + Math.sin(a0) * inner];
    const inner1: Vec3 = [cx + Math.cos(a1) * inner, cy, cz + Math.sin(a1) * inner];
    const outer0: Vec3 = [cx + Math.cos(a0) * outer, cy, cz + Math.sin(a0) * outer];
    const outer1: Vec3 = [cx + Math.cos(a1) * outer, cy, cz + Math.sin(a1) * outer];
    tris.push({ a: inner0, b: outer0, c: outer1, tone });
    tris.push({ a: inner0, b: outer1, c: inner1, tone });
  }
  return tris;
}

/* the craft at one moment: the plate, the canopy, the camera, four arms with
   their motors, marker lights and ringed rotors whose blades turn */
function model(t: number): Tri[] {
  const tris: Tri[] = [];
  const bob = 0;

  tris.push(...box(0, 0.04 + bob, 0, 0.8, 0.13, 0.5, 1));
  tris.push(...box(0, 0.145 + bob, -0.01, 0.36, 0.09, 0.24, 7));
  tris.push(...box(0, -0.06 + bob, 0.25, 0.18, 0.1, 0.12, 7));

  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const cx = Math.cos(a);
    const cz = Math.sin(a);

    /* the arms sit under the plate and reach out to the motors */
    tris.push(...box(cx * 0.52, -0.04 + bob, cz * 0.52, 0.95, 0.06, 0.07, 5, -a));
    tris.push(...box(cx * 0.98, 0.02 + bob, cz * 0.98, 0.12, 0.1, 0.12, 7));

    /* marker lights: amber on the left pair, green on the right */
    tris.push(...box(cx * 0.58, -0.01 + bob, cz * 0.58, 0.07, 0.06, 0.07, i === 0 || i === 3 ? 4 : 3));

    /* the rotor: a light rim held still while its blades turn inside it */
    tris.push(...ring(cx * 0.98, 0.08 + bob, cz * 0.98, 0.4, 0.46, 24, 2));
    tris.push(...box(cx * 0.98, 0.09 + bob, cz * 0.98, 0.08, 0.05, 0.08, 2));

    const spin = t * 6.5 * (i % 2 === 0 ? 1 : -1) + i * 1.7;
    for (let b = 0; b < 3; b += 1) {
      const angle = spin + (b * Math.PI * 2) / 3;
      const bx = Math.cos(angle);
      const bz = Math.sin(angle);
      tris.push(
        ...box(cx * 0.98 + bx * 0.22, 0.095 + bob, cz * 0.98 + bz * 0.22, 0.44, 0.012, 0.08, 6, -angle),
      );
    }
  }

  return tris;
}

/* project the model, keep the nearest part of every cell, and write it out */
function render(t: number, grid: Grid): Run[][] {
  /* held steady at a three-quarter view: only the blades turn */
  const yaw = 0.62;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosE = Math.cos(ELEVATION);
  const sinE = Math.sin(ELEVATION);

  const depth = new Float32Array(grid.cols * grid.rows).fill(-Infinity);
  const tone = new Uint8Array(grid.cols * grid.rows);

  const project = (v: Vec3): [number, number, number] => {
    const x = v[0] * cosY - v[2] * sinY;
    const z = v[0] * sinY + v[2] * cosY;
    const gx = grid.cols / 2 + x * grid.scale;
    const gy = grid.rows / 2 - ((v[1] - 0.08) * cosE - z * sinE) * grid.scale * 0.5;
    return [gx, gy, z * cosE + v[1] * sinE];
  };

  for (const tri of model(t)) {
    const [ax, ay, ad] = project(tri.a);
    const [bx, by, bd] = project(tri.b);
    const [cx, cy, cd] = project(tri.c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) continue;

    const fromX = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5));
    const toX = Math.min(grid.cols - 1, Math.ceil(Math.max(ax, bx, cx) + 0.5));
    const fromY = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5));
    const toY = Math.min(grid.rows - 1, Math.ceil(Math.max(ay, by, cy) + 0.5));

    for (let y = fromY; y <= toY; y += 1) {
      for (let x = fromX; x <= toX; x += 1) {
        const px = x + 0.5;
        const py = y + 0.5;
        const wa = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
        const wb = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
        const wc = 1 - wa - wb;
        if (wa < -0.002 || wb < -0.002 || wc < -0.002) continue;
        const d = wa * ad + wb * bd + wc * cd;
        const i = y * grid.cols + x;
        if (d <= depth[i]) continue;
        depth[i] = d;
        tone[i] = tri.tone;
      }
    }
  }

  const rows: Run[][] = [];
  for (let y = 0; y < grid.rows; y += 1) {
    const runs: Run[] = [];
    for (let x = 0; x < grid.cols; x += 1) {
      const ink = INK[tone[y * grid.cols + x]];
      const text = ink ? ink[0] : " ";
      const cls = ink ? ink[1] : undefined;
      const last = runs[runs.length - 1];
      if (last && last.cls === cls) last.text += text;
      else runs.push({ text, cls });
    }
    rows.push(runs);
  }
  return rows;
}

export default function AsciiUav() {
  const [t, setT] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const boxRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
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

  const rows = useMemo(() => render(t, narrow ? NARROW : WIDE), [t, narrow]);

  return (
    <figure className="ascii" ref={boxRef}>
      <pre className="ascii__art ascii__anim" aria-hidden="true">
        {rows.map((row, y) => (
          <span key={y} className="ascii__row">
            {row.map((run, i) => (
              <span key={i} className={run.cls}>
                {run.text}
              </span>
            ))}
          </span>
        ))}
      </pre>
      <span className="sr-only">
        An animated character model of a quadcopter turning in three dimensions,
        its bright green airframe and light rotors moving above the console.
      </span>
    </figure>
  );
}
