"use client";

import { useEffect, useRef, useState } from "react";

/* A quadcopter seen from above, in the console's own character set: four arms on
   an X frame, four spinning discs, a dark plate for the body, and the ground
   scrolling underneath. Every frame is composed from characters, never an image. */

const ROTOR = ["-=o=-", "\\o//", "||o||", "//o\\"];

/* Columns are exact: rotor hubs at 8 and 40, body plate 16 to 32. */
const CRAFT = [
  "      %RTR%                           %RTR%",
  "        \\\\                              //",
  "         @\\\\                          //%",
  "            \\\\                      //",
  "              \\\\                  //",
  "                +=================+",
  "                |#################|",
  "                |##=============##|",
  "                |#################|",
  "                +-----------------+",
  "              \\\\                  //",
  "            \\\\                      //",
  "         @\\\\                          //%",
  "        \\\\                              //",
  "      %RTR%                           %RTR%"
];

const ROTOR_ROWS = [0, 14];

/* Ground passing underneath, at two speeds. */
const GRID = ".:..:....:.:...:..:....:.:...:..:....:.:..:";
const GROUND = "~~-^^~~-~~~^^~-~~-^^~~-~~~^^~-~~-^^~~-~~~^^~-~~-^";

const WIDTH = 44;
const TICK = 80;

function band(pattern: string, offset: number, width: number) {
  let full = "";
  while (full.length < width + pattern.length) full += pattern;
  const start = ((offset % pattern.length) + pattern.length) % pattern.length;
  return full.slice(start, start + width);
}

/* The LEDs on the arms: amber on the left pair, green on the right. */
function paint(text: string) {
  return text.split(/([@%])/).map((part, index) => {
    if (part === "@") {
      return (
        <span key={index} className="ascii__led-a">
          *
        </span>
      );
    }
    if (part === "%") {
      return (
        <span key={index} className="ascii__led-g">
          *
        </span>
      );
    }
    return part || null;
  });
}

type Row = { text: string; tone?: "hot" | "grid" | "ground" };

function compose(t: number): Row[] {
  const rotor = ROTOR[t % ROTOR.length];
  const lifted = Math.sin(t / 4) > 0;

  const craft: Row[] = CRAFT.map((line, index) => ({
    text: line.split("%RTR%").join(rotor),
    tone: ROTOR_ROWS.includes(index) ? "hot" : undefined,
  }));

  // One row of hover travel: the pad goes below when the craft rises and above
  // when it settles, so the block never changes height.
  const pad: Row = { text: " " };
  const rows: Row[] = lifted ? [...craft, pad] : [pad, ...craft];

  rows.push({ text: band(GRID, Math.floor(t / 4), WIDTH), tone: "grid" });
  rows.push({ text: band(GROUND, t, WIDTH), tone: "ground" });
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
          <span
            key={index}
            className={"ascii__row" + (row.tone ? " ascii__" + row.tone : "")}
          >
            {paint(row.text)}
          </span>
        ))}
      </pre>
      <span className="sr-only">
        An animated line drawing of a quadcopter seen from above, hovering over
        terrain.
      </span>
    </figure>
  );
}
