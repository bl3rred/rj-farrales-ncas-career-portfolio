"use client";

import { useEffect, useRef, useState } from "react";

/* A quadrotor in the console's own character set: four props blurring over a
   parallax ground line. Frames are composed from parts, so the art stays crisp
   at any width the terminal gives it. */

const ROTOR = ["-o-", "\\o/", "|o|", "/o\\"];

const CRAFT = [
  "     %L%                     %R%",
  "      |                       |",
  "      +-----------+-----------+",
  "                  |",
  "            +-----------+",
  "            |  AEROTYPE  |",
  "            |  [ PI 5 ]  |",
  "            +-----+-----+",
  "                  |",
  "                [CAM]",
  "                  |",
  "                  v",
];

const RIDGE = ".:..:.:...:..:.:..:.::..:...:.:";
const GROUND = "~~~--~~-~---~~-~~--~~~-~--~~--~~~-~";

const WIDTH = 48;
const TICK = 90;

function band(pattern: string, offset: number, width: number) {
  let full = "";
  while (full.length < width + pattern.length) full += pattern;
  const start = ((offset % pattern.length) + pattern.length) % pattern.length;
  return full.slice(start, start + width);
}

function compose(t: number) {
  const rotor = ROTOR[t % ROTOR.length];
  const craft = CRAFT.map((line) =>
    line.split("%L%").join(rotor).split("%R%").join(rotor),
  );
  return {
    craft: craft.join("\n"),
    ridge: band(RIDGE, Math.floor(t / 2), WIDTH),
    ground: band(GROUND, t, WIDTH),
  };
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

  const frame = compose(t);

  return (
    <figure className="ascii" ref={boxRef}>
      <pre className="ascii__art ascii__anim" aria-hidden="true">
        {frame.craft}
        {"\n"}
        <span className="ascii__ridge">{frame.ridge}</span>
        {"\n"}
        {frame.ground}
      </pre>
      <span className="sr-only">
        An animated line drawing of a quadrotor hovering over terrain.
      </span>
    </figure>
  );
}
