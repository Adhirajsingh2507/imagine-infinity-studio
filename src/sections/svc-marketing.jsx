import "./svc-marketing.css";

// Services · 01 — Marketing. "Services creates understanding."
// The mockup's Services board row for Marketing: a small "01 /" label, a thin-serif title and a
// short statement beside a frame lit in the pillar's own identity — cinematic footage and motion.
// No footage has been supplied yet, so the frame is a labelled placeholder: a warm peach-gold key
// light raking in from the top right (the set light on a camera), a violet fill low on the left,
// and a slow beam of light that travels across the frame like a camera move. Below, the four
// things we do, then the closing line and one action.
// All decoration is light (static radial gradients drifting on transform/opacity), aria-hidden.
const GROUPS = [
  {
    id: "strategy",
    title: "Strategy & Social Media",
    items: [
      "Social media strategy and management",
      "Content calendars and campaign planning",
      "Platform-specific content for Instagram, Facebook and LinkedIn",
      "Community management and brand communication",
    ],
  },
  {
    id: "production",
    title: "Film, Shoot & Production",
    items: [
      "Professional photography and videography",
      "Brand films, commercials and product shoots",
      "Reels, short-form video and long-form editing",
      "On-location and studio production",
    ],
  },
  {
    id: "design",
    title: "Design & Motion",
    items: [
      "Brand creatives and graphic design",
      "Campaign design and advertising assets",
      "Motion graphics, animation and visual effects",
      "Promotional videos and creative storytelling",
    ],
  },
  {
    id: "performance",
    title: "Performance & Influence",
    items: [
      "Paid social and performance marketing",
      "Influencer marketing and creator collaborations",
      "Campaign planning, targeting and optimisation",
      "Lead-generation campaigns and reporting",
    ],
  },
];

const Arrow = ({ className }) => (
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

export default function SvcMarketing() {
  return (
    <section
      id="svc-marketing"
      data-design-node="svc-marketing"
      className="svc-mkt"
      aria-labelledby="svc-marketing-title"
    >
      <div className="svc-mkt__light" aria-hidden="true">
        <span className="svc-mkt__bloom svc-mkt__bloom--gold" />
        <span className="svc-mkt__bloom svc-mkt__bloom--violet" />
      </div>

      <div className="svc-mkt__intro">
        <header className="svc-mkt__copy">
          <p className="svc-mkt__eyebrow">
            <span className="svc-mkt__index">01 /</span> Marketing
          </p>
          <h2 id="svc-marketing-title" className="svc-mkt__title">
            <span className="svc-mkt__line">Make your brand</span>{" "}
            <span className="svc-mkt__line">impossible to ignore.</span>
          </h2>
          <p className="svc-mkt__lede">
            We combine strategy, creative production and digital distribution to help brands
            capture attention and turn it into opportunity.
          </p>
        </header>

        <figure
          className="svc-mkt__media media-placeholder"
          aria-label="Image coming soon: brand film and campaign footage from our shoots"
        >
          <span className="svc-mkt__scene" aria-hidden="true">
            <span className="svc-mkt__glow svc-mkt__glow--key" />
            <span className="svc-mkt__glow svc-mkt__glow--fill" />
            <span className="svc-mkt__glow svc-mkt__glow--beam" />
            <span className="svc-mkt__glow svc-mkt__glow--flare" />
          </span>
          <figcaption className="svc-mkt__caption" aria-hidden="true">
            <span>Brand film &amp; campaign footage · coming soon</span>
            <span className="svc-mkt__rec">16:9</span>
          </figcaption>
        </figure>
      </div>

      <div className="svc-mkt__build">
        <h3 className="svc-mkt__subtitle">What we do</h3>
        <ol className="svc-mkt__groups">
          {GROUPS.map((g, i) => (
            <li key={g.id} className="svc-mkt__group-item">
              <article className="svc-mkt__group" aria-labelledby={`svc-mkt-${g.id}`}>
                <span className="svc-mkt__group-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <h4 id={`svc-mkt-${g.id}`} className="svc-mkt__group-title">
                  {g.title}
                </h4>
                <ul className="svc-mkt__list">
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="svc-mkt__close">
        <p className="svc-mkt__statement">
          More than content. A complete creative and marketing operation.
        </p>
        <a className="button svc-mkt__action" href="contact.html">
          Discuss Your Marketing Goals
          <Arrow className="svc-mkt__arrow" />
        </a>
      </div>
    </section>
  );
}
