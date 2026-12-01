"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import ComputerScene, { type ScenePhase } from "./ComputerScene";
import Terminal from "./Terminal";

const VIEWS = [
  "home",
  "about",
  "skills",
  "projects",
  "experience",
  "resume",
  "career",
  "references",
  "help",
];

/**
 * One scene, two surfaces. The 3D workstation stays mounted for the whole visit:
 * the camera flies to the glass, the terminal is composited inside that same
 * screen, and leaving pulls the camera back out. Nothing cross-fades between two
 * separate pages, so the move reads as one continuous shot.
 *
 * The printable portfolio is always mounted but only shown by print.css, so the
 * PDF can never drift from the content the terminal displays.
 */
export default function App({ printable }: { printable: ReactNode }) {
  const [phase, setPhase] = useState<ScenePhase>("door");
  const [snap, setSnap] = useState(false);
  const settled = useRef(false);

  useEffect(() => {
    const filename = "RJ Farrales - NCAS Student Challenge";
    const setTitle = () => {
      document.title = filename;
    };
    window.addEventListener("beforeprint", setTitle);
    window.addEventListener("afterprint", setTitle);
    return () => {
      window.removeEventListener("beforeprint", setTitle);
      window.removeEventListener("afterprint", setTitle);
    };
  }, []);

  // A deep link (#skills) starts already seated at the screen.
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (VIEWS.includes(id)) {
      settled.current = true;
      setSnap(true);
      setPhase("inside");
    }
  }, []);

  const begin = (fast = false) => {
    settled.current = true;
    setSnap(fast);
    setPhase("entering");
  };

  const exit = () => {
    setSnap(false);
    setPhase("leaving");
  };

  const layerClass = [
    "screen-layer",
    `is-${phase}`,
    snap ? "is-snap" : "",
    phase === "inside" ? "" : "is-moving",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div className="app">
        <ComputerScene
          phase={phase}
          snap={snap}
          onBegin={begin}
          onArrive={() => setPhase("inside")}
          onReturned={() => setPhase("door")}
        />

        {phase !== "door" ? (
          <div className={layerClass}>
            <Terminal onExit={exit} />
            <span className="screen-layer__glass" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <div className="print-root">{printable}</div>
    </>
  );
}
