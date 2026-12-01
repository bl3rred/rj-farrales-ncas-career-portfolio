import {
  aiDisclosure,
  contactNote,
  experiences,
  pathway,
  profile,
  references,
  resume,
  sections,
  skills,
  summary,
} from "@/content/portfolio";
import { asset } from "@/lib/asset";
import { withCitations } from "@/lib/citations";
import ResumeDocument from "./ResumeDocument";

/**
 * The printable portfolio. Mounted on every page but only rendered by print.css,
 * so the PDF contains the same content the terminal displays, in the order the
 * NCAS rules require.
 */

function SectionHead({ index, title, id }: { index: string; title: string; id: string }) {
  return (
    <>
      <p className="doc__index">
        {index} <span aria-hidden="true">/</span> {title.toUpperCase()}
      </p>
      <h2 id={`${id}-h`} className="doc__h">
        {title}
      </h2>
      <div className="doc__rule" aria-hidden="true" />
    </>
  );
}

export default function Document() {
  const primary = skills.filter((skill) => !skill.optional);
  const optional = skills.filter((skill) => skill.optional);

  return (
    <main className="doc" aria-label="NCAS career portfolio">
      <header className="doc__head">
        <p className="doc__eyebrow">Career portfolio · NCAS Student Challenge</p>
        <h1 className="doc__name">{profile.name}</h1>
        <p className="doc__tagline">{profile.tagline}</p>
        <p className="doc__meta">
          {profile.location} · Target: {profile.targetRole.toLowerCase()} for uncrewed aerospace
          vehicles · U.S. Citizen · Clearance Eligible
        </p>
      </header>

      <section id="summary" className="doc__section" aria-labelledby="summary-h">
        <SectionHead id="summary" index={sections[0].index} title={sections[0].title} />
        {summary.map((paragraph, index) => (
          <p key={index} className="doc__para">
            {withCitations(paragraph)}
          </p>
        ))}
      </section>

      <section id="skills" className="doc__section" aria-labelledby="skills-h">
        <SectionHead id="skills" index={sections[1].index} title={sections[1].title} />
        <p className="doc__lede">
          Six skills, each tied to a project or deliverable that exists today. Taxonomy tags refer
          to NASA&rsquo;s technology taxonomy areas.
        </p>
        <ul className="doc__skills">
          {primary.map((skill) => (
            <li key={skill.name} className="doc__skill">
              <span className="doc__skill-name">{skill.name}</span>
              <span className="doc__skill-tag">{skill.taxonomy}</span>
              <span className="doc__skill-body">{skill.evidence}</span>
            </li>
          ))}
        </ul>
        {optional.length ? (
          <>
            <p className="doc__label">Additional</p>
            <ul className="doc__skills">
              {optional.map((skill) => (
                <li key={skill.name} className="doc__skill">
                  <span className="doc__skill-name">{skill.name}</span>
                  <span className="doc__skill-tag">{skill.taxonomy}</span>
                  <span className="doc__skill-body">{skill.evidence}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section id="work" className="doc__section" aria-labelledby="work-h">
        <SectionHead id="work" index={sections[2].index} title={sections[2].title} />
        <p className="doc__lede">
          Three entries. Each has a description followed by a separate note on how the work maps to
          NASA and aerospace needs. Status labels state what is finished and what is still running.
        </p>
        {experiences.map((experience) => (
          <article key={experience.id} className="doc__entry">
            <p className="doc__entry-status">{experience.statusLabel}</p>
            <h3 className="doc__entry-title">{experience.title}</h3>
            <p className="doc__entry-meta">
              {experience.org} · {experience.dates}
            </p>
            <p className="doc__para">{withCitations(experience.description)}</p>
            <p className="doc__align-label">NASA alignment</p>
            <p className="doc__para doc__para--muted">{withCitations(experience.alignment)}</p>
            {experience.diagram ? (
              <figure className="doc__figure">
                <img
                  src={asset(experience.diagram.src)}
                  alt={experience.diagram.alt}
                  width={880}
                  height={300}
                />
                <figcaption>{experience.diagram.caption}</figcaption>
              </figure>
            ) : null}
          </article>
        ))}
      </section>

      <section id="resume" className="doc__section" aria-labelledby="resume-h">
        <SectionHead id="resume" index={sections[3].index} title={sections[3].title} />
        <p className="doc__lede">{resume.note}</p>
        <div className="doc__resume">
          <ResumeDocument />
        </div>
      </section>

      <section id="pathway" className="doc__section" aria-labelledby="pathway-h">
        <SectionHead id="pathway" index={sections[4].index} title={sections[4].title} />
        {pathway.paragraphs.map((paragraph, index) => (
          <p key={index} className="doc__para">
            {withCitations(paragraph)}
          </p>
        ))}

        <table className="doc__table">
          <tbody>
            <tr>
              <th scope="row">Target role</th>
              <td>{pathway.targetRole}</td>
            </tr>
            <tr>
              <th scope="row">Directorate</th>
              <td>{pathway.directorate}</td>
            </tr>
            {pathway.centers.map((center) => (
              <tr key={center.name}>
                <th scope="row">{center.name}</th>
                <td>{center.focus}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Taxonomy</th>
              <td>{pathway.taxonomy.join(" · ")}</td>
            </tr>
            <tr>
              <th scope="row">Next step</th>
              <td>{pathway.nextStep}</td>
            </tr>
          </tbody>
        </table>

        <ol className="doc__chain">
          {pathway.chain.map((step) => (
            <li key={step.label}>
              <b>{step.label}</b> — {step.detail}
            </li>
          ))}
        </ol>
      </section>

      <section id="references" className="doc__section" aria-labelledby="references-h">
        <SectionHead id="references" index={sections[5].index} title={sections[5].title} />
        <p className="doc__lede">
          External sources support external claims only. Everything claimed about my own work is
          evidenced by the project entry it appears in.
        </p>
        <ol className="doc__refs">
          {references.map((reference) => (
            <li key={reference.id} id={`ref-${reference.id}`}>
              <span className="doc__ref-num">[{reference.id}]</span>
              <span>
                {reference.label}. {reference.detail}{" "}
                {reference.href ? <a href={reference.href}>{reference.href}</a> : null}
                {reference.extraHrefs?.map((extra) => (
                  <span key={extra.href}>
                    {" · "}
                    <a href={extra.href}>{extra.label}</a>
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="doc__foot">
        <p className="doc__ai">{aiDisclosure}</p>
        <p className="doc__contact">
          {profile.fullName} · {profile.location} · {contactNote} · github.com/bl3rred
        </p>
      </footer>
    </main>
  );
}
