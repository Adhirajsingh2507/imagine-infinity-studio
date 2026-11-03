import "./home-cta.css";

// Home · Section 5 — Final CTA.
// The mockup's closing frame: a low horizon of violet light rising from below the fold, a
// faint peach-gold glow above it, and one centred line of copy with a single action.
// The light is the only decorative device; it is aria-hidden.
export default function HomeCta() {
  return (
    <section id="home-cta" data-design-node="home-cta" className="home-cta" aria-labelledby="home-cta-title">
      <div className="home-cta__light" aria-hidden="true">
        <span className="home-cta__bloom home-cta__bloom--horizon" />
        <span className="home-cta__bloom home-cta__bloom--rim" />
        <span className="home-cta__bloom home-cta__bloom--gold" />
      </div>

      <div className="home-cta__copy">
        <h2 id="home-cta-title" className="home-cta__title">
          Your next big move starts with an idea.
        </h2>
        <p className="home-cta__lede">Let&rsquo;s turn it into something real.</p>
        <a className="button home-cta__action" href="contact.html">
          Start a Project
          <svg
            className="home-cta__arrow"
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
      </div>
    </section>
  );
}
