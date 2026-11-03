import "./selected-work.css";

// Home · Section 3 — Selected work. "Home creates curiosity."
// The mockup's split: a quiet copy column on the left ("Ideas brought to life" with a short
// gold rule), an image-led portfolio wall on the right. Only real projects from the copy are
// shown (no invented results); images have not been supplied, so each tile is a labelled
// placeholder frame lit in its own language with static radial gradients drifting on
// transform/opacity — the light is the only decorative device.
const WORK = [
  {
    id: "sajawat-jewellery",
    name: "Sajawat Jewellery",
    discipline: "Creative Campaigns & Digital Content",
    media: "Sajawat Jewellery campaign footage",
    caption: "Campaign footage",
    lights: ["velvet", "g1", "g2", "g3"],
  },
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    media: "Nav Shristi brand photography",
    caption: "Photography",
    lights: ["key", "rim"],
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    media: "website project previews",
    caption: "Site previews",
    lights: ["screen", "glint", "fill"],
  },
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    media: "Ornate.Aura visual content",
    caption: "Visual content",
    lights: ["halo", "warm"],
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    media: "AI agent demonstrations",
    caption: "AI demos",
    lights: ["halo", "core", "n1", "n2"],
  },
];

function Arrow({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 11L11 5M6 5h5v5" />
    </svg>
  );
}

export default function SelectedWork() {
  return (
    <section
      id="selected-work"
      data-design-node="selected-work"
      className="selected-work"
      aria-labelledby="selected-work-title"
    >
      <div className="selected-work__light" aria-hidden="true">
        <span className="selected-work__bloom selected-work__bloom--violet" />
        <span className="selected-work__bloom selected-work__bloom--gold" />
      </div>

      <header className="selected-work__head">
        <p className="selected-work__eyebrow">Less talk. More creation.</p>
        <h2 id="selected-work-title" className="selected-work__title">
          We imagine it. We make it happen.
        </h2>
        <span className="selected-work__rule" aria-hidden="true" />
        <p className="selected-work__body">
          A selection of brands, campaigns and digital experiences brought to life by our studio.
        </p>
        <a className="selected-work__cta" href="work.html">
          View All Projects
          <Arrow className="selected-work__arrow" />
        </a>
      </header>

      <ul className="selected-work__wall">
        {WORK.map((w, i) => (
          <li key={w.id} className={`selected-work__item selected-work__item--${i + 1}`}>
            <a className={`selected-work__tile selected-work__tile--${w.id}`} href="work.html#projects">
              <figure className="selected-work__media media-placeholder" aria-label={`Image coming soon: ${w.media}`}>
                <span className="selected-work__scene" aria-hidden="true">
                  {w.lights.map((l) => (
                    <span key={l} className={`selected-work__glow selected-work__glow--${l}`} />
                  ))}
                </span>
                <figcaption className="selected-work__caption" aria-hidden="true">
                  {w.caption} · soon
                </figcaption>
              </figure>
              <span className="selected-work__label">
                <span className="selected-work__index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <span className="selected-work__name">{w.name}</span>
                <span className="selected-work__discipline">{w.discipline}</span>
                <Arrow className="selected-work__tile-arrow" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
