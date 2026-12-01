import { additionalRoles, education, educationGoal, honors, projects, resumeHeader, roles, skillGroups } from "@/content/resume";

/**
 * The one-page resume. Same data as the terminal's resume view, laid out for
 * paper: centred header, ruled section headings, right-aligned dates, compact
 * bullets. print.css controls the page box and type scale.
 */
export default function ResumeDocument() {
  return (
    <article className="rdoc" aria-label="Resume of Roland (RJ) Farrales">
      <header className="rdoc__head">
        <p className="rdoc__name">{resumeHeader.name}</p>
        <p className="rdoc__contact">
          <a href={`mailto:${resumeHeader.email}`}>{resumeHeader.email}</a>
          <span> | </span>
          {resumeHeader.links.map((link) => (
            <span key={link.href}>
              <a href={link.href}>{link.label}</a>
              <span> | </span>
            </span>
          ))}
          <span>{resumeHeader.phone}</span>
          <span> | </span>
          <span>{resumeHeader.status}</span>
        </p>
      </header>

      <section className="rdoc__section">
        <h2 className="rdoc__h">Education</h2>
        {education.map((item) => (
          <div key={item.school} className="rdoc__block">
            <div className="rdoc__row">
              <span>
                <b>{item.school}</b> — {item.detail}
              </span>
              <span className="rdoc__dates">{item.dates}</span>
            </div>
            <p className="rdoc__note">{item.note}</p>
            <p className="rdoc__note">{educationGoal}</p>
          </div>
        ))}
      </section>

      <section className="rdoc__section">
        <h2 className="rdoc__h">Experience</h2>
        {[...roles, ...additionalRoles].map((role) => (
          <div key={role.org} className="rdoc__block">
            <div className="rdoc__row">
              <span>
                <b>{role.role}</b>, {role.org}
              </span>
              <span className="rdoc__dates">{role.dates}</span>
            </div>
            <ul className="rdoc__bullets">
              {role.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rdoc__section">
        <h2 className="rdoc__h">Projects</h2>
        {projects.map((project) => (
          <div key={project.name} className="rdoc__block">
            <div className="rdoc__row">
              <span>
                <b>{project.name}</b>
                <span className="rdoc__stack"> — {project.stack}</span>
              </span>
              {project.dates ? <span className="rdoc__dates">{project.dates}</span> : null}
            </div>
            <ul className="rdoc__bullets">
              {project.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rdoc__section">
        <h2 className="rdoc__h">Skills</h2>
        {skillGroups.map((group) => (
          <p key={group.label} className="rdoc__skill">
            <b>{group.label}:</b> {group.items}
          </p>
        ))}
      </section>

      <section className="rdoc__section">
        <h2 className="rdoc__h">Awards &amp; Competitions</h2>
        <ul className="rdoc__bullets">
          {honors.map((honor) => (
            <li key={honor}>{honor}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
