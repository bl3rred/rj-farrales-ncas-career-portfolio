"use client";

import { useEffect, useState, type ReactNode } from "react";
import ComputerScene from "./ComputerScene";
import Terminal from "./Terminal";

/**
 * Two phases, one document. The terminal is the whole site; the printable
 * portfolio is always mounted but only shown by print.css, so the PDF can never
 * drift from the content the terminal displays.
 */
export default function App({ printable }: { printable: ReactNode }) {
  const [entered, setEntered] = useState(false);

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

  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    const views = [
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
    if (views.includes(id)) setEntered(true);
  }, []);

  return (
    <>
      <div className="app">{entered ? <Terminal onExit={() => setEntered(false)} /> : <ComputerScene onEnter={() => setEntered(true)} />}</div>
      <div className="print-root">{printable}</div>
    </>
  );
}
