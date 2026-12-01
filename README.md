# RJ Farrales — NCAS Student Challenge

A single-screen career portfolio that opens as a 3D industrial workstation. Click the monitor
and the camera pushes into the screen: amber boots to green phosphor, and the whole portfolio
lives inside one persistent terminal. Nothing scrolls between pages, and nothing reloads.

**Live:** https://bl3rred.github.io/rj-farrales-ncas-career-portfolio/

## How it works

- **Door** (`components/ComputerScene.tsx`) — a procedurally built three.js scene: CRT body,
  curved glass, keyboard, desk, mug, warm screen light, cool rim light. The screen is raycast
  hit-tested, so hovering brightens it and clicking starts a 1.35 s camera push-in that shifts
  the phosphor from amber to green. `Skip` and `prefers-reduced-motion` cut straight in. If
  WebGL cannot start, the same framing is served as a still plate (`public/plate.jpg`).
- **Console** (`components/Terminal.tsx`) — persistent header, section strip, scrollable output
  viewport, prompt, command chips and a status line. Views swap in place.
- **Views** (`components/views.tsx`) — Executive Summary, Technical Skills, Experiences and
  Projects, Leadership and Professional Experience, Resume, NASA Career Pathway, References,
  plus `help`. Every section is also a button in the strip, so the terminal is optional.
- **Aerial band** (`components/UavScene.tsx`) — a wireframe quadrotor over a terrain grid with a
  conceptual sensor cone. Lazily mounted, mounted anyway after 3 s if the observer never fires,
  and replaced by a static SVG if WebGL fails. Labelled as conceptual, never as telemetry.

## Commands

| Command | Behaviour |
| --- | --- |
| `help` | Command reference |
| `about` | Executive summary |
| `skills` | Technical skills and taxonomy tags |
| `projects` | The three featured entries, each with NASA alignment |
| `experience` | Leadership and professional roles |
| `resume` | The complete one-page resume |
| `career` | NASA career pathway alignment |
| `references` | Ten sources, cited as [1] to [10] |
| `home` / `back` / `clear` | Console home, previous view, clear the screen |
| `pdf` | Print / save the portfolio as a PDF |
| `exit` | Return to the physical machine |

Aliases: `exp` and `work` open Projects, `pathway` and `nasa` open Career, `refs` opens References,
`cv` opens Resume, `quit` exits, `cls` clears.
Arrow keys walk history, Tab completes, `Ctrl`/`Cmd`+`K` focuses the prompt. Unknown input
returns the nearest command. Deep links work: `/#skills`, `/#resume`, and so on.

## Content

All copy lives in two typed files and is used by both the screen and the PDFs:

- `content/portfolio.ts` — the approved NCAS copy: 228-word summary, six experience and
  alignment blocks, 288-word pathway, ten references, AI disclosure.
- `content/resume.ts` — resume roles, projects, skills, honours.

**One value to fill in:** `profile.email` is empty because no address was supplied, and inventing
one would put a dead address on a submission. Until it is set, the PDF footer and the terminal's
contact line say "Email available on request via LinkedIn". Set it once in
`content/portfolio.ts` and it flows everywhere.

## PDFs

Both PDFs are generated from the same React components the site renders:

- `public/RJ Farrales - NCAS Student Challenge.pdf` — the portfolio. The terminal is hidden by
  `app/print.css` and the printable document (`components/Document.tsx`), which is mounted on
  every page but only shown in print, expands all six sections in the required order.
- `public/RJ Farrales - NCAS Student Challenge Resume.pdf` — the one-page resume, Letter size,
  0.5 in page margin, centred header, ruled headings, right-aligned dates.

Re-generate after a content change (Chrome or Edge, no extra dependencies):

```bash
npm run build
npx serve out -l 3200 &
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=12000 \
  --print-to-pdf="public/RJ Farrales - NCAS Student Challenge.pdf" http://127.0.0.1:3200/
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu \
  --no-pdf-header-footer --virtual-time-budget=12000 \
  --print-to-pdf="public/RJ Farrales - NCAS Student Challenge Resume.pdf" http://127.0.0.1:3200/resume/
```

The in-app **Portfolio PDF** and **Resume PDF** controls open the print dialog, which also
produces these files with the right names.

## Run locally

```bash
npm install      # or: bun install
npm run dev      # http://localhost:3000
```

Other scripts: `npm run typecheck`, `npm run build`, `npm run start`.

## Deploy

The site is a static export (`output: "export"`, `trailingSlash: true`) so it can be hosted on
GitHub Pages with no server. `.github/workflows/deploy.yml` builds on every push to `main`,
typechecks first, writes `out/.nojekyll`, and publishes `out/` through the Pages actions.

GitHub Pages serves project sites from a sub-path, so the workflow sets
`NEXT_PUBLIC_BASE_PATH=/rj-farrales-ncas-career-portfolio`. That value feeds `next.config.ts`
(base path and asset prefix) and `lib/asset.ts` (files in `public/`). If you fork this to another
repository, change that one value.

For root hosting (Vercel, Netlify, Cloudflare Pages) leave `NEXT_PUBLIC_BASE_PATH` unset. The
build then emits root-relative URLs and the same `out/` directory works as-is.

## Accessibility

- Semantic landmarks, one `h1` per view, focus moved to the view heading on every change, and an
  `aria-live` region announcing it.
- The section strip and command chips are real buttons; the prompt has a label and a
  described-by status line.
- Visible amber focus rings; `Escape` releases the prompt; `Ctrl`/`Cmd`+`K` returns to it.
- `prefers-reduced-motion` removes the camera push-in, the UAV animation, the scanline pulse and
  the caret blink.
- Without WebGL the door falls back to a still plate and the aerial band to a static SVG. The
  terminal is ordinary DOM, so content is readable with JavaScript disabled in the exported HTML.

## Accuracy

No NASA branding, no NASA logos, nothing implying NASA employment, endorsement or sponsorship.
L'SPACE is described as a proposal academy, not an internship. Aerotype is a platform under
development: the diagram is conceptual architecture, and no GPS-denied autonomy is claimed as
fielded. The aerial band is a generic multirotor over a grid and is labelled conceptual.
