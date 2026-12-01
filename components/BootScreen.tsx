"use client";

import { useEffect, useRef, useState } from "react";

interface BootLine {
  text: string;
  delay: number;
  muted?: boolean;
  bright?: boolean;
}

const LINES: BootLine[] = [
  { text: "RJ BIOS v1.04    (C) 1996 Farrales Systems", delay: 260 },
  { text: "CPU: 486DX2-66   Memory Test: 640K OK", delay: 240 },
  { text: "", delay: 120 },
  { text: "Detecting IDE drives ...", delay: 420 },
  { text: "  Primary Master  : RJ-PORTFOLIO", delay: 210 },
  { text: "  Primary Slave   : NONE", delay: 160 },
  { text: "  Keyboard ........ detected", delay: 170 },
  { text: "  Video ........... VGA 80x25", delay: 170 },
  { text: "", delay: 180 },
  { text: "Booting from hard disk ...", delay: 520 },
  { text: "", delay: 220 },
  { text: "Starting RJ PORTFOLIO", delay: 760, bright: true },
  { text: "Loading CAREER.DAT ............. OK", delay: 260, muted: true },
  { text: "", delay: 200 },
  { text: "C:\\RJ> type help", delay: 520, muted: true },
];

/**
 * The machine coming up. Runs on the glass of the same monitor the camera just
 * flew into: CRT power-on flash, BIOS post, disk load, prompt. Any key skips it.
 */
export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const finished = useRef(false);
  const timer = useRef<number | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      if (timer.current !== null) window.clearTimeout(timer.current);
      done.current();
    };

    let index = 0;
    const step = () => {
      index += 1;
      setShown(index);
      if (index >= LINES.length) {
        timer.current = window.setTimeout(finish, 460);
        return;
      }
      timer.current = window.setTimeout(step, LINES[index].delay);
    };
    timer.current = window.setTimeout(step, LINES[0].delay);

    const skip = () => finish();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  return (
    <div className="boot" role="presentation">
      <span className="boot__flash" aria-hidden="true" />
      <div className="boot__text" aria-live="polite">
        {LINES.slice(0, shown).map((line, index) => (
          <p
            key={index}
            className={`boot__line${line.muted ? " is-muted" : ""}${line.bright ? " is-bright" : ""}`}
          >
            {line.text || "\u00A0"}
          </p>
        ))}
        {shown >= LINES.length ? null : (
          <p className="boot__line">
            <span className="boot__block" aria-hidden="true" />
          </p>
        )}
      </div>
      <p className="boot__skip">press any key to skip</p>
    </div>
  );
}
