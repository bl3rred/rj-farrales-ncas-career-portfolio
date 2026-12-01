"use client";

import type { ReactNode } from "react";
import {
  conceptualNotice,
  experiences,
  pathway,
  references,
  skills,
  summary,
} from "@/content/portfolio";
import {
  additionalRoles,
  education,
  educationGoal,
  honors,
  projects as resumeProjects,
  resumeHeader,
  roles,
  skillGroups,
} from "@/content/resume";
import { asset } from "@/lib/asset";
import UavBand from "./UavBand";

/* ------------------------------------------------------------------ shared */

export type ViewId =
  | "home"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "resume"
  | "career"
  | "references"
  | "help";

export const VIEW_LABELS: Record<ViewId, string> = {
  home: "Home",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  resume: "Resume",
  career: "Career",
  references: "References",
  help: "Help",
};

/** Renders `[n]` markers as tappable phosphor citations that open the sources. */
function Cite({ text, onRef }: { text: string; onRef: (id: number) => void }) {
  const parts = text.split(/(\[\d{1,2}\])/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = /^\[(\d{1,2})\]$/.exec(part);
        if (!match) return <span key={index}>{part}</span>;
        const id = Number(match[1]);
        return (
          <sup key={index} className="cite">
            <button type="button" onClick={() => onRef(id)} aria-label={`Source ${id}`}>
              {id}
            </button>
          </sup>
        );
      })}
    </>
  );
}

function ViewHead({
  command,
  title,
  note,
}: {
  command: string;
  title: string;
  note?: string;
}) {
  return (
    <header className="view__head">
      <p className="view__echo">
        <span className="view__prompt">rj@portfolio:~$</span> {command}
      </p>
      <h1 className="view__title" tabIndex={-1} id="view-title">
        {title}
      </h1>
      {note ? <p className="view__note">{note}</p> : null}
      <div className="view__rule" aria-hidden="true" />
    </header>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <div className="view__body">{children}</div>;
}

/* -------------------------------------------------------------------- home */

export function HomeView({
  onNavigate,
  onCommand,
}: {
  onNavigate: (view: ViewId) => void;
  onCommand: (command: string) => void;
}) {
  return (
    <>
      <header className="home">
        <p className="home__kicker">
          NCAS Student Challenge <span aria-hidden="true">/</span> Career Portfolio
        </p>
        <h1 className="home__name" tabIndex={-1} id="view-title">
          Roland (RJ) Farrales
        </h1>
        <p className="home__role">
          Aerospace engineering student · Mt. San Jacinto College
          <br />
          Target: guidance, navigation and control for uncrewed aerospace vehicles
        </p>
        <div className="home__status" role="list">
          <span role="listitem">
            <b>SYSTEM</b> READY
          </span>
          <span role="listitem">
            <b>SECTIONS</b> 06
          </span>
          <span role="listitem">
            <b>SOURCES</b> 10
          </span>
          <span role="listitem">
            <b>STATUS</b> APPLYING · SUMMER 2027 OSTEM
          </span>
        </div>
      </header>

      <div className="home__grid">
        <button type="button" className="home__jump" onClick={() => onNavigate("about")}>
          <span>01</span> Executive Summary
        </button>
        <button type="button" className="home__jump" onClick={() => onNavigate("skills")}>
          <span>02</span> Technical Skills
        </button>
        <button type="button" className="home__jump" onClick={() => onNavigate("projects")}>
          <span>03</span> Experiences and Projects
        </button>
        <button type="button" className="home__jump" onClick={() => onNavigate("resume")}>
          <span>04</span> Resume
        </button>
        <button type="button" className="home__jump" onClick={() => onNavigate("career")}>
          <span>05</span> NASA Career Pathway
        </button>
        <button type="button" className="home__jump" onClick={() => onNavigate("references")}>
          <span>06</span> References
        </button>
      </div>

      <UavBand />

      <p className="home__hint">
        Type <button type="button" onClick={() => onCommand("help")}>help</button> for every
        command, or use the section strip above. Commands change this screen; nothing reloads.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------- about */

export function AboutView({ onRef }: { onRef: (id: number) => void }) {
  return (
    <>
      <ViewHead
        command="about"
        title="Executive Summary"
        note="228 words · the approved summary"
      />
      <Body>
        {summary.map((paragraph, index) => (
          <p key={index} className="view__para">
            <Cite text={paragraph} onRef={onRef} />
          </p>
        ))}
      </Body>
    </>
  );
}

/* ------------------------------------------------------------------ skills */

export function SkillsView() {
  return (
    <>
      <ViewHead
        command="skills"
        title="Technical Skills"
        note="Six evidenced skills, plus supporting tools"
      />
      <Body>
        <ul className="skills">
          {skills
            .filter((skill) => !skill.optional)
            .map((skill) => (
              <li key={skill.name} className="skills__item">
                <div>
                  <p className="skills__name">{skill.name}</p>
                  <p className="skills__evidence">{skill.evidence}</p>
                </div>
                <span className="skills__tag">{skill.taxonomy}</span>
              </li>
            ))}
        </ul>

        <p className="view__label">Additional</p>
        <ul className="skills skills--muted">
          {skills
            .filter((skill) => skill.optional)
            .map((skill) => (
              <li key={skill.name} className="skills__item">
                <div>
                  <p className="skills__name">{skill.name}</p>
                  <p className="skills__evidence">{skill.evidence}</p>
                </div>
                <span className="skills__tag">{skill.taxonomy}</span>
              </li>
            ))}
        </ul>
      </Body>
    </>
  );
}

/* ---------------------------------------------------------------- projects */

export function ProjectsView({ onRef }: { onRef: (id: number) => void }) {
  return (
    <>
      <ViewHead
        command="projects"
        title="Experiences and Projects"
        note="Three entries · descriptions and NASA alignment kept separate"
      />
      <Body>
        {experiences.map((experience) => (
          <article key={experience.id} className="entry">
            <div className="entry__top">
              <span className={`entry__status is-${experience.status}`}>
                {experience.statusLabel}
              </span>
              <h2 className="entry__title">{experience.title}</h2>
              <p className="entry__meta">
                {experience.org} <span aria-hidden="true">/</span> {experience.dates}
              </p>
            </div>
            <p className="entry__text">
              <Cite text={experience.description} onRef={onRef} />
            </p>
            <div className="entry__align">
              <p className="entry__align-label">NASA alignment</p>
              <p className="entry__text">
                <Cite text={experience.alignment} onRef={onRef} />
              </p>
            </div>
            {experience.diagram ? (
              <figure className="entry__figure">
                <img
                  src={asset(experience.diagram.src)}
                  alt={experience.diagram.alt}
                  width={880}
                  height={300}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{experience.diagram.caption}</figcaption>
              </figure>
            ) : null}
          </article>
        ))}
      </Body>
    </>
  );
}

/* -------------------------------------------------------------- experience */

export function ExperienceView() {
  return (
    <>
      <ViewHead
        command="experience"
        title="Leadership and Professional Experience"
        note="Roles, organisations and dates as supplied"
      />
      <Body>
        <ol className="roles">
          {[...roles, ...additionalRoles].map((role) => (
            <li key={role.org} className="role">
              <div className="role__top">
                <h2 className="role__org">{role.org}</h2>
                <span className="role__dates">{role.dates}</span>
              </div>
              <p className="role__title">{role.role}</p>
              <ul className="role__bullets">
                {role.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="view__foot">
          The one-page resume condenses these roles with projects and skills.{" "}
          <a className="view__link" href={asset("/resume/")}>
            Open the resume page
          </a>
          .
        </p>
      </Body>
    </>
  );
}

/* ------------------------------------------------------------------ resume */

export function ResumeView() {
  return (
    <>
      <ViewHead
        command="resume"
        title="Resume"
        note="One page · aerospace engineering focus"
      />
      <Body>
        <div className="resume">
          <p className="resume__name">{resumeHeader.name}</p>
          <p className="resume__contact">
            {resumeHeader.email} · {resumeHeader.phone} ·{" "}
            {resumeHeader.links.map((link) => link.label).join(" · ")}
          </p>
          <p className="resume__status">
            {resumeHeader.location} · {resumeHeader.status}
          </p>

          <p className="resume__section">Education</p>
          {education.map((item) => (
            <div key={item.school} className="resume__block">
              <div className="resume__row">
                <span>
                  <b>{item.school}</b> — {item.detail}
                </span>
                <span className="resume__dates">{item.dates}</span>
              </div>
              <p className="resume__note">{item.note}</p>
              <p className="resume__note">{educationGoal}</p>
            </div>
          ))}

          <p className="resume__section">Experience</p>
          {[...roles, ...additionalRoles].map((role) => (
            <div key={role.org} className="resume__block">
              <div className="resume__row">
                <span>
                  <b>{role.role}</b>, {role.org}
                </span>
                <span className="resume__dates">{role.dates}</span>
              </div>
              <ul>
                {role.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}

          <p className="resume__section">Projects</p>
          {resumeProjects.map((project) => (
            <div key={project.name} className="resume__block">
              <div className="resume__row">
                <span>
                  <b>{project.name}</b> · {project.stack}
                </span>
                {project.dates ? <span className="resume__dates">{project.dates}</span> : null}
              </div>
              <ul>
                {project.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}

          <p className="resume__section">Skills</p>
          {skillGroups.map((group) => (
            <div key={group.label} className="resume__skill">
              <span>{group.label}</span>
              <span>{group.items}</span>
            </div>
          ))}

          <p className="resume__section">Awards &amp; Competitions</p>
          <ul className="resume__honors">
            {honors.map((honor) => (
              <li key={honor}>{honor}</li>
            ))}
          </ul>
        </div>

        <p className="view__foot">
          <a className="view__link" href={asset("/resume/")}>
            Open the one-page resume page
          </a>{" "}
          and print it to PDF. The screen view and the PDF use the same data.
        </p>
      </Body>
    </>
  );
}

/* ------------------------------------------------------------------ career */

export function CareerView({ onRef }: { onRef: (id: number) => void }) {
  return (
    <>
      <ViewHead
        command="career"
        title="NASA Career Pathway Alignment"
        note="Community college → fundamentals → skills → projects → NASA needs → career"
      />
      <Body>
        <div className="pathway">
          <div className="pathway__prose">
            {pathway.paragraphs.map((paragraph, index) => (
              <p key={index} className="view__para">
                <Cite text={paragraph} onRef={onRef} />
              </p>
            ))}
          </div>

          <aside className="pathway__card" aria-label="Pathway summary">
            <p className="card__label">Target role</p>
            <p className="card__value">{pathway.targetRole}</p>
            <p className="card__label">Directorate</p>
            <p className="card__value">{pathway.directorate}</p>
            <p className="card__label">Centers</p>
            <ul className="card__centers">
              {pathway.centers.map((center) => (
                <li key={center.name}>
                  <span className="card__center-name">{center.name}</span>
                  <span className="card__center-focus">{center.focus}</span>
                </li>
              ))}
            </ul>
            <p className="card__label">Taxonomy</p>
            <ul className="card__tags">
              {pathway.taxonomy.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <p className="card__next">{pathway.nextStep}</p>
          </aside>
        </div>

        <div className="chain" role="list" aria-label="Career pathway chain">
          {pathway.chain.map((step, index) => (
            <div className="chain__step" key={step.label} role="listitem">
              <span className="chain__index">{String(index + 1).padStart(2, "0")}</span>
              <span className="chain__label">{step.label}</span>
              <span className="chain__detail">{step.detail}</span>
            </div>
          ))}
        </div>
      </Body>
    </>
  );
}

/* -------------------------------------------------------------- references */

export function ReferencesView({
  highlight,
}: {
  highlight: number | null;
}) {
  return (
    <>
      <ViewHead
        command="references"
        title="References"
        note="Ten sources, cited in the text as [1] to [10]"
      />
      <Body>
        <p className="view__para view__note">
          External sources support external claims only. Everything claimed about my own work is
          evidenced by the project entry it appears in.
        </p>
        <ol className="refs">
          {references.map((reference) => (
            <li
              key={reference.id}
              id={`ref-${reference.id}`}
              className={`refs__item${highlight === reference.id ? " is-hit" : ""}`}
            >
              <span className="refs__num">[{reference.id}]</span>
              <span className="refs__body">
                <span className="refs__label">{reference.label}</span>{" "}
                {reference.detail}{" "}
                {reference.href ? (
                  <a
                    className="refs__link"
                    href={reference.href}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {reference.href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}
                  </a>
                ) : null}
                {reference.extraHrefs?.map((extra) => (
                  <span key={extra.href}>
                    {" · "}
                    <a
                      className="refs__link"
                      href={extra.href}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {extra.label}
                    </a>
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </Body>
    </>
  );
}

/* -------------------------------------------------------------------- help */

const HELP_ROWS: [string, string, string][] = [
  ["help", "", "List every command"],
  ["about", "", "Executive summary"],
  ["skills", "", "Technical skills and taxonomy tags"],
  ["projects", "", "Featured experiences and projects"],
  ["experience", "", "Leadership and professional roles"],
  ["resume", "", "The complete one-page resume"],
  ["career", "", "NASA career pathway alignment"],
  ["references", "", "Citations and sources"],
  ["home", "", "Return to the console home screen"],
  ["back", "", "Return to the previous view"],
  ["clear", "", "Clear the screen"],
  ["pdf", "print", "Export the portfolio as a PDF"],
  ["exit", "quit", "Return to the physical machine"],
];

export function HelpView({ onCommand }: { onCommand: (command: string) => void }) {
  return (
    <>
      <ViewHead command="help" title="Command Reference" note="Every command works" />
      <Body>
        <table className="help">
          <thead className="sr-only">
            <tr>
              <th scope="col">Command</th>
              <th scope="col">Behaviour</th>
            </tr>
          </thead>
          <tbody>
            {HELP_ROWS.map(([command, alias, description]) => (
              <tr key={command}>
                <th scope="row">
                  <button type="button" className="help__run" onClick={() => onCommand(command)}>
                    {command}
                  </button>
                  {alias ? <span className="help__alias"> ({alias})</span> : null}
                </th>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="view__foot">
          Arrow keys walk the history. Tab completes. Every section is also a button in the strip
          above the screen. {conceptualNotice}
        </p>
      </Body>
    </>
  );
}
