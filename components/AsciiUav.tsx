"use client";

import { useEffect, useRef, useState } from "react";

/* A quadrotor in the console's own character set, hovering over three layers of
   landscape. Every frame is composed from parts — rotor phase, hover bob, three
   scrolling bands — so the scene stays crisp at any size and needs no image. */

const ROTOR = ["-=o=-", "\\\\o//", "||o||", "//o\\\\"];

/* Columns are exact: hub left 12, hub right 38, mast 32. */
const CRAFT = [
  "          *              .                     *             .",
  "                                                   ( )",
  "                 .                      *                .",
  "                             .                        .",
  "                 %LEFT%                    %RIGHT%",
  "                   |                         |",
  "                   +------------+------------+",
  "                                |",
  "                          +-----------+",
  "                          |  AEROTYPE |",
  "                          |  [ PI 5 ] |",
  "                          +-----+-----+",
  "                                |",
  "                              [CAM]",
  "                                v",
];

const ROTOR_ROW = 4;
const CAMERA_ROWS = [13, 14];

/* Two depths: a distant ridge and the ground under the craft. */
const FAR = "__..--''--..____..--''--..____..--''--..____..--''--..____";
const GROUND = "^^~~^^^~~^~~^^^~~~^^~~^^^~~~^^~~^^^~~^^~-~~^~~^~~^^~~^^^~~";

const WIDTH = 64;
const TICK = 80;

function band(pattern: string, offset: number, width: number) {
  let full = "";
  while (full.length < width + pattern.length) full += pattern;
  const start = ((offset % pattern.length) + pattern.length) % pattern.length;
  return full.slice(start, start + width);
}

type Tone = "hot" | "cam" | "far";

function compose(t: number) {
  const rotor = ROTOR[t % ROTOR.length];
  const lifted = Math.sin(t / 4) > 0;

  const craft = CRAFT.map((line, index) => ({
    text: line.split("%LEFT%").join(rotor).split("%RIGHT%").join(rotor),
    tone: (index === ROTOR_ROW
      ? "hot"
      : CAMERA_ROWS.includes(index)
        ? "cam"
        : undefined) as Tone | undefined,
  }));

  // One row of hover travel: the pad goes below when the craft rises, above
  // when it settles, so the block never changes height.
  const pad = { text: "", tone: undefined as Tone | undefined };
  const rows: { text: string; tone?: Tone }[] = lifted
    ? [...craft, pad]
    : [pad, ...craft];

  rows.push({ text: band(FAR, Math.floor(t / 4), WIDTH), tone: "far" });
  rows.push({ text: band(GROUND, t, WIDTH) });
  return rows;
}

export default function AsciiUav() {
  const [t, setT] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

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

  const rows = compose(t);

  return (
    <figure className="ascii" ref={boxRef}>
      <pre className="ascii__art ascii__anim" aria-hidden="true">
        {rows.map((row, index) => (
          <span key={index} className={row.tone ? `ascii__${row.tone}` : undefined}>
            {row.text}
            {"\n"}
          </span>
        ))}
      </pre>
      <span className="sr-only">
        An animated line drawing of a quadrotor hovering over terrain.
      </span>
    </figure>
  );
}
