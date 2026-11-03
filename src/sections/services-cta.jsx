import "./services-cta.css";

// Services · Final CTA — "Have a challenge in mind?"
// The mockup's closing frame on the Services board: a planet's horizon glowing in violet light
// above one italic line of copy and a single outlined action. The light is the only decorative
// device; it is aria-hidden.
export default function ServicesCta() {
  return (
    <section
      id="services-cta"
      data-design-node="services-cta"
      className="services-cta"
      aria-labelledby="services-cta-title"
    >
      <div className="services-cta__light" aria-hidden="true">
        <span className="services-cta__bloom services-cta__bloom--field" />
        <span className="services-cta__bloom services-cta__bloom--horizon" />
        <span className="services-cta__shade" />
        <span className="services-cta__bloom services-cta__bloom--gold" />
      </div>

      <div className="services-cta__copy">
        <h2 id="services-cta-title" className="services-cta__title">
          Have a challenge in mind?
        </h2>
        <p className="services-cta__lede">
          Tell us what you&rsquo;re trying to solve. We&rsquo;ll explore the right way to build it.
        </p>
        <a className="button services-cta__action" href="contact.html">
          Let&rsquo;s Talk
          <svg
            className="services-cta__arrow"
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
