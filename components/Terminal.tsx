"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import {
  AboutView,
  CareerView,
  ExperienceView,
  HelpView,
  HomeView,
  ProjectsView,
  ReferencesView,
  ResumeView,
  SkillsView,
  VIEW_LABELS,
  type ViewId,
} from "./views";

const ORDER: ViewId[] = [
  "about",
  "skills",
  "projects",
  "experience",
  "resume",
  "career",
  "references",
];

const COMMANDS = [
  "help",
  "about",
  "skills",
  "projects",
  "experience",
  "resume",
  "career",
  "references",
  "home",
  "dir",
  "back",
  "clear",
  "pdf",
  "exit",
] as const;

const ALIASES: Record<string, string> = {
  "?": "help",
  whoami: "about",
  summary: "about",
  exp: "experience",
  work: "projects",
  pathway: "career",
  nasa: "career",
  cv: "resume",
  refs: "references",
  sources: "references",
  print: "pdf",
  cls: "clear",
  quit: "exit",
  dir: "home",
  ls: "home",
  // the file names the home screen lists
  "about.txt": "about",
  "skills.txt": "skills",
  "projects.txt": "projects",
  "experience.txt": "experience",
  "resume.txt": "resume",
  "career.txt": "career",
  "refs.txt": "references",
  "references.txt": "references",
  "home.txt": "home",
  "help.txt": "help",
};

const PROMPT = "C:\\RJ>";

const PORTFOLIO_PDF = "/RJ Farrales - NCAS Student Challenge.pdf";
const RESUME_PDF = "/RJ Farrales - NCAS Student Challenge Resume.pdf";

/** POST text, printed into the same screen the console uses. */
const BOOT_LINES: { text: string; delay: number; muted?: boolean; bright?: boolean }[] = [
  { text: "RJ BIOS v1.04    (C) 1996 Farrales Systems", delay: 240 },
  { text: "CPU: 486DX2-66   Memory Test: 640K OK", delay: 220 },
  { text: "", delay: 90 },
  { text: "Detecting IDE drives ...", delay: 380 },
  { text: "  Primary Master  : RJ-PORTFOLIO", delay: 180 },
  { text: "  Primary Slave   : NONE", delay: 140 },
  { text: "  Keyboard ........ detected", delay: 150 },
  { text: "  Video ........... VGA 80x25", delay: 150 },
  { text: "", delay: 150 },
  { text: "Booting from hard disk ...", delay: 440 },
  { text: "", delay: 180 },
  { text: "Starting RJ PORTFOLIO", delay: 620, bright: true },
  { text: "Loading CAREER.DAT ............. OK", delay: 220, muted: true },
  { text: "", delay: 160 },
];

function distance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const row = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[n];
}

const isView = (value: string): value is ViewId =>
  value === "home" || value === "help" || (ORDER as string[]).includes(value);

/**
 * The console. It posts into itself: the BIOS lines are the first output on this
 * screen, and everything the commands print afterwards lands in the same stream,
 * in the same type, with no second surface appearing.
 */
export default function Terminal({
  boot = false,
  onBooted,
  onExit,
}: {
  boot?: boolean;
  onBooted?: () => void;
  onExit: () => void;
}) {
  const [view, setView] = useState<ViewId>("home");
  const [stack, setStack] = useState<ViewId[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [error, setError] = useState<{ command: string; hint: string } | null>(null);
  const [cleared, setCleared] = useState(false);
  const [busy, setBusy] = useState(false);

  const [bootLines, setBootLines] = useState<typeof BOOT_LINES>([]);
  const [posting, setPosting] = useState(boot);

  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<ViewId>("home");
  const bootedRef = useRef(false);
  const bootedCb = useRef(onBooted);
  bootedCb.current = onBooted;

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  // The machine posting, inside this screen.
  useEffect(() => {
    if (!boot || bootedRef.current) return;
    let index = 0;
    let timer = 0;
    let cancelled = false;

    const finish = () => {
      if (cancelled || bootedRef.current) return;
      bootedRef.current = true;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      setBootLines(BOOT_LINES);
      setPosting(false);
      bootedCb.current?.();
      const node = outRef.current;
      if (node) node.scrollTop = node.scrollHeight;
      window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
    };

    const step = () => {
      index += 1;
      setBootLines(BOOT_LINES.slice(0, index));
      if (index >= BOOT_LINES.length) {
        timer = window.setTimeout(finish, 420);
        return;
      }
      timer = window.setTimeout(step, BOOT_LINES[index].delay);
    };

    const skip = () => finish();
    timer = window.setTimeout(step, BOOT_LINES[0].delay);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [boot]);

  const go = useCallback((next: ViewId, push = true) => {
    if (push && viewRef.current !== next) {
      const previous = viewRef.current;
      setStack((current) => [...current, previous].slice(-20));
    }
    viewRef.current = next;
    setView(next);
    setError(null);
    setCleared(false);
    setBusy(true);
    window.setTimeout(() => setBusy(false), 140);
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace("#", "");
      if (isView(id)) {
        setView(id);
        setStack([]);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  useEffect(() => {
    if (view === "home") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } else {
      window.history.replaceState(null, "", `#${view}`);
    }
  }, [view]);

  // Land on the new output, not on the top of the whole transcript.
  useEffect(() => {
    const node = outRef.current;
    const anchor = anchorRef.current;
    if (node && anchor) {
      node.scrollTop = Math.max(0, anchor.offsetTop - node.offsetTop - 6);
    }
    if (!posting) inputRef.current?.focus({ preventScroll: true });
  }, [view, cleared, posting]);

  const run = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      const [first, ...rest] = trimmed.split(/\s+/);
      const name = ALIASES[first.toLowerCase()] ?? first.toLowerCase();
      setHistory((current) => [trimmed, ...current].slice(0, 40));
      setHistoryIndex(-1);

      if (name === "clear") {
        setView("home");
        setCleared(true);
        setError(null);
        setStack([]);
        return;
      }

      if (name === "back") {
        const previous = stack[stack.length - 1];
        if (previous) {
          setStack((current) => current.slice(0, -1));
          go(previous, false);
        } else {
          go("home", false);
        }
        return;
      }

      if (name === "home") {
        go("home");
        return;
      }

      if (name === "pdf") {
        const target = rest[0]?.toLowerCase();
        const file = target === "resume" || target === "cv" ? RESUME_PDF : PORTFOLIO_PDF;
        window.open(asset(file), "_blank", "noopener");
        return;
      }

      if (name === "exit") {
        onExit();
        return;
      }

      if (name === "help" || isView(name)) {
        go(name as ViewId);
        return;
      }

      const suggestion = COMMANDS.reduce(
        (best, candidate) => {
          const d = distance(name, candidate);
          return d < best.d ? { name: candidate, d } : best;
        },
        { name: "", d: Number.POSITIVE_INFINITY },
      );

      setError({
        command: rest.length ? `${first} ${rest.join(" ")}` : first,
        hint:
          suggestion.d <= 2
            ? `Did you mean "${suggestion.name}"? Type help for the full list.`
            : "Type help for the full list.",
      });
      setCleared(false);
    },
    [go, onExit, stack],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setValue(history[next]);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setValue("");
        return;
      }
      const next = historyIndex - 1;
      setHistoryIndex(next);
      setValue(history[next]);
      return;
    }
    if (event.key === "Tab") {
      const query = value.trim().toLowerCase();
      const files = COMMANDS.filter((command) => command !== "dir").map(
        (command) => `${command}.txt`,
      );
      const match = [...COMMANDS, ...files].find((command) => command.startsWith(query));
      if (match) {
        event.preventDefault();
        setValue(match);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  const echoed = useMemo(() => (error ? error.command : null), [error]);

  return (
    <div
      className={`term${busy ? " is-busy" : ""}${posting ? " is-posting" : ""}`}
      onMouseDown={() => {
        if (!posting) inputRef.current?.focus({ preventScroll: true });
      }}
    >
      {posting ? <span className="term__strike" aria-hidden="true" /> : null}

      <header className="term__bar">
        <span className="term__brand">RJ@PORTFOLIO</span>
        <span className="term__where">{posting ? "POST" : VIEW_LABELS[view].toUpperCase()}</span>
      </header>

      <div
        className="term__out"
        ref={outRef}
        tabIndex={-1}
        role="region"
        aria-label={posting ? "Boot output" : `${VIEW_LABELS[view]} output`}
      >
        {bootLines.length ? (
          <div className={`term__post${posting ? " is-live" : ""}`} aria-hidden={!posting}>
            {bootLines.map((line, index) => (
              <p
                key={index}
                className={`term__line${line.muted ? " is-muted" : ""}${line.bright ? " is-bright" : ""}`}
              >
                {line.text || "\u00A0"}
              </p>
            ))}
            {posting ? (
              <p className="term__line">
                <span className="term__block" aria-hidden="true" />
              </p>
            ) : null}
          </div>
        ) : null}

        {!posting && error ? (
          <div className="term__error" role="alert">
            <p>
              <span className="term__echo-prompt">{PROMPT}</span> {echoed}
            </p>
            <p className="term__error-hint">{error.hint}</p>
          </div>
        ) : null}

        {!posting ? (
          <p className="sr-only" aria-live="polite">
            {cleared ? "Screen cleared" : `Showing ${VIEW_LABELS[view]}`}
          </p>
        ) : null}

        <div ref={anchorRef} aria-hidden="true" />

        {posting ? null : cleared ? (
          <div className="term__cleared">
            <p className="view__echo">
              <span className="view__prompt">{PROMPT}</span> cls
            </p>
            <p className="term__cleared-hint">Screen cleared. Type help, or a section name.</p>
          </div>
        ) : view === "home" ? (
          <HomeView />
        ) : view === "about" ? (
          <AboutView />
        ) : view === "skills" ? (
          <SkillsView />
        ) : view === "projects" ? (
          <ProjectsView />
        ) : view === "experience" ? (
          <ExperienceView />
        ) : view === "resume" ? (
          <ResumeView />
        ) : view === "career" ? (
          <CareerView />
        ) : view === "references" ? (
          <ReferencesView />
        ) : (
          <HelpView />
        )}
      </div>

      {posting ? null : (
        <form
          className="term__input"
          onSubmit={(event) => {
            event.preventDefault();
            run(value);
            setValue("");
          }}
        >
          <label className="sr-only" htmlFor="terminal-input">
            Terminal command
          </label>
          <span className="term__prompt" aria-hidden="true">
            {PROMPT}
          </span>
          <input
            id="terminal-input"
            ref={inputRef}
            className="term__field"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
      )}
    </div>
  );
}
