import "./services-hero.css";

// Services page hero — "Services creates understanding". As on the mockup's Services board: a
// small label, a two-line thin-serif title and two short lines of copy, set left on a mostly
// empty dark ground. The light is the only decorative device: two enormous, static radial
// blooms (violet + peach-gold) on the right, drifting slowly on transform/opacity. aria-hidden.
export default function ServicesHero() {
  return (
    <section
      id="services-hero"
      data-design-node="services-hero"
      className="services-hero"
      aria-labelledby="services-hero-title"
    >
      <div className="services-hero__light" aria-hidden="true">
        <span className="services-hero__bloom services-hero__bloom--violet" />
        <span className="services-hero__bloom services-hero__bloom--gold" />
      </div>

      <div className="services-hero__copy">
        <p className="services-hero__eyebrow">Services</p>
        <h1 id="services-hero-title" className="services-hero__title">
          <span className="services-hero__line">Four pillars.</span>{" "}
          <span className="services-hero__line">One connected studio.</span>
        </h1>
        <p className="services-hero__statement">
          We don&rsquo;t just make things look better. We make businesses work better.
        </p>
        <p className="services-hero__lede">
          Explore the creative, digital and intelligent capabilities that help ambitious businesses
          stand out and move forward.
        </p>
      </div>
    </section>
  );
}
