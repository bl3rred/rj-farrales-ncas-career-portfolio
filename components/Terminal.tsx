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
};

const PROMPT = "C:\\RJ>";

const PORTFOLIO_PDF = "/RJ Farrales - NCAS Student Challenge.pdf";
const RESUME_PDF = "/RJ Farrales - NCAS Student Challenge Resume.pdf";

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
 * The terminal. Nothing on this surface is a link, a tab or a card: you type, it
 * answers. Sections are commands, the PDFs are commands, leaving is a command.
 */
export default function Terminal({ onExit }: { onExit: () => void }) {
  const [view, setView] = useState<ViewId>("home");
  const [stack, setStack] = useState<ViewId[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [error, setError] = useState<{ command: string; hint: string } | null>(null);
  const [cleared, setCleared] = useState(false);
  const [busy, setBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<ViewId>("home");

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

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

  // Deep links: #skills opens the skills view directly.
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

  useEffect(() => {
    const node = outRef.current;
    if (node) node.scrollTop = 0;
    inputRef.current?.focus({ preventScroll: true });
  }, [view, cleared]);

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
      const match = COMMANDS.find((command) => command.startsWith(query));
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

  const echoed = useMemo(() => {
    if (error) return error.command;
    return null;
  }, [error]);

  return (
    <div
      className={`term${busy ? " is-busy" : ""}`}
      onMouseDown={() => inputRef.current?.focus({ preventScroll: true })}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <header className="term__bar">
        <span className="term__brand">RJ@PORTFOLIO</span>
        <span className="term__where">{VIEW_LABELS[view].toUpperCase()}</span>
      </header>

      <div
        className="term__out"
        ref={outRef}
        tabIndex={-1}
        role="region"
        aria-label={`${VIEW_LABELS[view]} output`}
      >
        {error ? (
          <div className="term__error" role="alert">
            <p>
              <span className="term__echo-prompt">{PROMPT}</span> {echoed}
            </p>
            <p className="term__error-hint">{error.hint}</p>
          </div>
        ) : null}

        <p className="sr-only" aria-live="polite">
          {cleared ? "Screen cleared" : `Showing ${VIEW_LABELS[view]}`}
        </p>

        {cleared ? (
          <div className="term__cleared">
            <p className="view__echo">
              <span className="view__prompt">{PROMPT}</span>
              <span className="term__cursor" aria-hidden="true" />
            </p>
            <p className="term__cleared-hint">
              Screen cleared. Type help, or the name of a section.
            </p>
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
    </div>
  );
}
