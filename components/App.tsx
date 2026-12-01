"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import BootScreen from "./BootScreen";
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
 * One scene. The workstation sits switched off until you enter: the camera flies
 * to the glass, the tube comes up on the same screen, the machine posts, and the
 * prompt appears. The 3D canvas never unmounts, so nothing cuts.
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

  // A deep link (#skills) starts already at the prompt.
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

  const booted = phase === "inside" || phase === "leaving";

  return (
    <>
      <div className="app">
        <ComputerScene
          phase={phase}
          snap={snap}
          onBegin={begin}
          onArrive={() => setPhase("booting")}
          onReturned={() => setPhase("door")}
        />

        {phase === "booting" || phase === "inside" || phase === "leaving" ? (
          <div className={`screen-layer is-${phase}`}>
            {booted ? (
              <Terminal onExit={exit} />
            ) : (
              <BootScreen onDone={() => setPhase("inside")} />
            )}
            <span className="screen-layer__glass" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <div className="print-root">{printable}</div>
    </>
  );
}
