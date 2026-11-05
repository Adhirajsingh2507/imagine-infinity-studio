import { useEffect, useId, useRef, useState } from "react";
import "./projects.css";
import { starPath } from "../lib/ornament.js";

// Work · Projects — Art Deco × orbita.
// A full-frame, mirrored gallery inside a double-ruled frame with stepped corners. The heading
// is crowned by a fan and closed by a chevron double rule; under it the four-part project
// format (from the copy) stands as a mirrored row of numbered steps. Square, tracked-caps
// filters sit on the axis; the wall is a centred, wrapping row of identical deco panels
// (3 + 2 on laptops), so every filtered subset stays symmetrical too.
//
// Case-study text has not been supplied: each panel shows the four case-study headings and is
// clearly marked "Case study coming soon" — no invented results or metrics. Images have not been
// supplied either: each panel holds a labelled placeholder frame (stepped gold frame, sunburst
// line work, a caption naming what goes there).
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
  },
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    pillar: "marketing",
    media: "Nav Shristi brand storytelling and social content",
    caption: "Brand story",
  },
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    pillar: "marketing",
    media: "Ornate.Aura visual content and brand presentation",
    caption: "Visual content",
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    pillar: "website-crm",
    media: "website project previews",
    caption: "Website previews",
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    pillar: "ai",
    media: "AI agent and automation demonstrations",
    caption: "AI demos",
  },
];

// The project format, exactly as in the copy.
const FORMAT = [
  { title: "The Challenge", note: "what the business needed" },
  { title: "Our Approach", note: "the thinking" },
  { title: "The Execution", note: "the creative, marketing or technology delivered" },
  { title: "The Outcome", note: "verified results, where available" },
];

// Half sunburst: rays from the centre of a base line.
function fanRays(cx, cy, r0, r1, count) {
  let d = "";
  for (let i = 0; i <= count; i++) {
    const a = Math.PI - (Math.PI * i) / count;
    d +=
      `M${(cx + r0 * Math.cos(a)).toFixed(2)} ${(cy - r0 * Math.sin(a)).toFixed(2)}` +
      `L${(cx + r1 * Math.cos(a)).toFixed(2)} ${(cy - r1 * Math.sin(a)).toFixed(2)}`;
  }
  return d;
}

const HEAD_RAYS = fanRays(100, 60, 12, 56, 18);
const MEDIA_RAYS = fanRays(100, 150, 18, 120, 16);

function ChevronRule({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 16" aria-hidden="true" focusable="false">
      <path d="M0 6H78M0 10H78M122 6H200M122 10H200" />
      <path d="M82 2L88 8L82 14M90 2L96 8L90 14M118 2L112 8L118 14M110 2L104 8L110 14" />
      <path className="projects__jewel" d={starPath(100, 8, 5)} />
    </svg>
  );
}

// Stepped crown over each panel: a mirrored ziggurat drawn as a double rule, with a small fan.
function Crown() {
  return (
    <svg className="projects__crown" viewBox="0 0 200 28" aria-hidden="true" focusable="false">
      <path className="projects__crown-ground" d="M40 28V18H60V8H140V18H160V28Z" />
      <path d="M40 27V17H59V7H141V17H160V27" />
      <path d="M46 27V21H65V11H135V21H154V27" />
      <path className="projects__fan" d={fanRays(100, 27, 4, 13, 8)} />
      <path className="projects__jewel" d={starPath(100, 3, 3)} />
    </svg>
  );
}

function Corners({ prefix }) {
  return ["tl", "tr", "bl", "br"].map((c) => (
    <span key={c} className={`${prefix}__corner ${prefix}__corner--${c}`} aria-hidden="true" />
  ));
}

export default function Projects() {
  const ref = useRef(null);
  const [filter, setFilter] = useState("all");
  const uid = useId();
  const visible = PROJECTS.filter((p) => filter === "all" || p.pillar === filter);
  const status =
    filter === "all"
      ? `Showing all ${visible.length} projects.`
      : visible.length
        ? `Showing ${visible.length} ${PILLAR_LABEL[filter]} project${visible.length === 1 ? "" : "s"}.`
        : `No ${PILLAR_LABEL[filter]} projects to show yet.`;

  // Content is visible by default; the hidden starting state applies only once JS has marked
  // the section as observable and motion is allowed.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="projects"
      data-design-node="projects"
      className="projects"
      aria-labelledby="projects-title"
    >
      <div className="projects__backdrop" aria-hidden="true">
        <span className="projects__sunburst" />
      </div>

      <div className="projects__frame" aria-hidden="true">
        <Corners prefix="projects" />
      </div>

      <div className="projects__inner">
        <header className="projects__head">
          <svg className="projects__head-fan" viewBox="0 0 200 64" aria-hidden="true" focusable="false">
            <path className="projects__fan" d={HEAD_RAYS} />
            <path className="projects__fan" d="M88 60A12 12 0 0 1 112 60" />
            <path d="M0 60H200M24 63H176" />
          </svg>
          <h2 id="projects-title" className="projects__title">
            Projects
          </h2>
          <ChevronRule className="projects__rule" />
          <p className="projects__format-lead">Every case study shows</p>
          <ol className="projects__format">
            {FORMAT.map((f, i) => (
              <li key={f.title} className="projects__format-step">
                <span className="projects__format-index" aria-hidden="true">
                  {["I", "II", "III", "IV"][i]}
                </span>
                <span className="projects__format-title">{f.title}</span>
                <span className="projects__format-note">{f.note}</span>
              </li>
            ))}
          </ol>
        </header>

        <div className="projects__controls">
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
        </div>

        <ul id={`${uid}-list`} className="projects__list" key={filter}>
          {visible.map((p) => {
            const n = String(PROJECTS.indexOf(p) + 1).padStart(2, "0");
            return (
              <li key={p.id} className="projects__item">
                <article className="projects__card" aria-labelledby={`${uid}-${p.id}`}>
                  <Crown />
                  <div className="projects__panel">
                    <Corners prefix="projects__panel" />

                    <figure className="projects__media media-placeholder" aria-label={`Image coming soon: ${p.media}`}>
                      <svg className="projects__media-art" viewBox="0 0 200 160" aria-hidden="true" focusable="false">
                        <path className="projects__fan" d={MEDIA_RAYS} />
                        <path d="M60 150A40 40 0 0 1 140 150M76 150A24 24 0 0 1 124 150" />
                        <path d="M10 150H190M24 155H176" />
                      </svg>
                      <figcaption className="projects__caption" aria-hidden="true">
                        {p.caption} · soon
                      </figcaption>
                    </figure>

                    <div className="projects__body">
                      <p className="projects__meta">
                        <span className="projects__index" aria-hidden="true">
                          {n}
                        </span>
                        <span className="projects__pillar">{PILLAR_LABEL[p.pillar]}</span>
                      </p>
                      <h3 id={`${uid}-${p.id}`} className="projects__name">
                        {p.name}
                      </h3>
                      <p className="projects__discipline">{p.discipline}</p>
                      <ChevronRule className="projects__divider" />
                      <ul className="projects__steps" aria-label="Case study sections">
                        {FORMAT.map((s) => (
                          <li key={s.title}>{s.title}</li>
                        ))}
                      </ul>
                      <p className="projects__soon">Case study coming soon</p>
                    </div>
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
      </div>
    </section>
  );
}
