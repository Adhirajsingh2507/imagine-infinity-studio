import Globe from "./globe.jsx";
import "./home-hero.css";

// Home · Section 1 — Hero. "Home creates curiosity."
// The mockup's opening frame: a short, left-set column of copy and, to its right, the
// ray-marched planet (owner's decision: globe only, no infinity ribbon). The light is the
// design: the planet's own glow plus two enormous, static radial blooms (violet + peach-gold)
// that drift on transform/opacity only. Everything decorative is aria-hidden.
export default function HomeHero() {
  return (
    <section id="home-hero" data-design-node="home-hero" className="home-hero" aria-labelledby="home-hero-title">
      <div className="home-hero__light" aria-hidden="true">
        <span className="home-hero__bloom home-hero__bloom--violet" />
        <span className="home-hero__bloom home-hero__bloom--gold" />
      </div>

      <div className="home-hero__copy">
        <p className="home-hero__eyebrow">Imagine Infinity Studio</p>
        <h1 id="home-hero-title" className="home-hero__title">
          The next version of your business <em>starts here.</em>
        </h1>
        <p className="home-hero__lede">
          We make brands impossible to ignore, digital experiences impossible to forget, and
          business processes smarter.
        </p>
        {/* "Marketing × Website & CRM × Optimisation × AI" — the × is drawn by CSS so screen
            readers hear a plain list, not "times". */}
        <ul className="home-hero__pillars" aria-label="What we do">
          <li>Marketing</li>
          <li>Website &amp; CRM</li>
          <li>Optimisation</li>
          <li>AI</li>
        </ul>
        <div className="home-hero__actions">
          <a className="button home-hero__cta" href="services.html">
            Explore What We Do
            <svg
              className="home-hero__arrow"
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
          </a>
          <a className="home-hero__link" href="work.html">
            View Our Work
          </a>
        </div>
      </div>

      <div className="home-hero__visual">
        <Globe className="home-hero__globe" />
      </div>
    </section>
  );
}
