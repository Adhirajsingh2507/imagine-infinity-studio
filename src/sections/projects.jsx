import { useId, useState } from "react";
import "./projects.css";

// Work · Projects — "Work creates trust."
// The mockup's filter pills over an image-led wall of five projects. Case-study text has not
// been supplied, so each card shows the four case-study headings (the project format from the
// copy) and is clearly marked "Case study coming soon" — no invented results or metrics.
// Images have not been supplied either: each frame is a labelled placeholder lit in its own
// language with static radial gradients (the light is the only decorative device).
const FILTERS = [
  { id: "all", label: "All" },
  { id: "marketing", label: "Marketing" },
  { id: "website-crm", label: "Website & CRM" },
  { id: "optimisation", label: "Optimisation" },
  { id: "ai", label: "AI" },
];

const PILLAR_LABEL = Object.fromEntries(FILTERS.map((f) => [f.id, f.label]));

const PROJECTS = [
  {
    id: "sajawat-jewellery",
    name: "Sajawat Jewellery",
    discipline: "Creative Campaigns & Digital Content",
    pillar: "marketing",
    media: "Sajawat Jewellery campaign imagery",
    caption: "Campaign imagery",
    scene: "jewel",
  },
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    pillar: "marketing",
    media: "Nav Shristi brand storytelling and social content",
    caption: "Brand story",
    scene: "portrait",
  },
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    pillar: "marketing",
    media: "Ornate.Aura visual content and brand presentation",
    caption: "Visual content",
    scene: "aura",
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    pillar: "website-crm",
    media: "website project previews",
    caption: "Website previews",
    scene: "screen",
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    pillar: "ai",
    media: "AI agent and automation demonstrations",
    caption: "AI demos",
    scene: "agent",
  },
];

const FORMAT = ["The Challenge", "Our Approach", "The Execution", "The Outcome"];

const SCENES = {
  jewel: ["velvet", "g1", "g2", "g3"],
  portrait: ["key", "rim"],
  aura: ["halo", "warm"],
  screen: ["screen", "glint", "fill"],
  agent: ["halo", "core", "n1", "n2"],
};

export default function Projects() {
  const [filter, setFilter] = useState("all");
  const uid = useId();
  const visible = PROJECTS.filter((p) => filter === "all" || p.pillar === filter);
  const status =
    filter === "all"
      ? `Showing all ${visible.length} projects.`
      : visible.length
        ? `Showing ${visible.length} ${PILLAR_LABEL[filter]} project${visible.length === 1 ? "" : "s"}.`
        : `No ${PILLAR_LABEL[filter]} projects to show yet.`;

  return (
    <section id="projects" data-design-node="projects" className="projects" aria-labelledby="projects-title">
      <div className="projects__light" aria-hidden="true">
        <span className="projects__bloom projects__bloom--violet" />
        <span className="projects__bloom projects__bloom--gold" />
      </div>

      <header className="projects__head">
        <h2 id="projects-title" className="projects__title">
          Projects
        </h2>
        <p className="projects__format-note">
          Every case study shows <span>The Challenge</span> · <span>Our Approach</span> ·{" "}
          <span>The Execution</span> · <span>The Outcome</span>.
        </p>
      </header>

      <div className="projects__filters" role="group" aria-label="Filter projects by pillar">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="projects__filter"
            aria-pressed={filter === f.id}
            aria-controls={`${uid}-list`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="projects__status" role="status" aria-live="polite">
        {status}
      </p>

      <ul id={`${uid}-list`} className="projects__list" data-filter={filter} key={filter}>
        {visible.map((p) => {
          const n = String(PROJECTS.indexOf(p) + 1).padStart(2, "0");
          return (
            <li key={p.id} className={`projects__item projects__item--${p.id}`}>
              <article className={`projects__card projects__card--${p.scene}`} aria-labelledby={`${uid}-${p.id}`}>
                <figure className="projects__media media-placeholder" aria-label={`Image coming soon: ${p.media}`}>
                  <span className="projects__scene" aria-hidden="true">
                    {SCENES[p.scene].map((l) => (
                      <span key={l} className={`projects__glow projects__glow--${l}`} />
                    ))}
                  </span>
                  <figcaption className="projects__caption" aria-hidden="true">
                    {p.caption} · soon
                  </figcaption>
                </figure>

                <div className="projects__body">
                  <p className="projects__meta">
                    <span className="projects__index" aria-hidden="true">
                      {n} /
                    </span>
                    <span className="projects__pillar">{PILLAR_LABEL[p.pillar]}</span>
                  </p>
                  <h3 id={`${uid}-${p.id}`} className="projects__name">
                    {p.name}
                  </h3>
                  <p className="projects__discipline">{p.discipline}</p>

                  <ul className="projects__steps" aria-label="Case study sections">
                    {FORMAT.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <p className="projects__soon">Case study coming soon</p>
                </div>
              </article>
            </li>
          );
        })}
        {!visible.length && (
          <li className="projects__empty">
            <p>{PILLAR_LABEL[filter]} case studies are coming soon.</p>
          </li>
        )}
      </ul>
    </section>
  );
}
