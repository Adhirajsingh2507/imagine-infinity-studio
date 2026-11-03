import "./about-hero.css";

// About page hero. The light is the design: two enormous, static radial blooms that drift
// slowly (transform/opacity only, GPU-composited) behind a short, left-set column of copy.
export default function AboutHero() {
  return (
    <section id="about-hero" data-design-node="about-hero" className="about-hero" aria-labelledby="about-hero-title">
      <div className="about-hero__light" aria-hidden="true">
        <span className="about-hero__bloom about-hero__bloom--violet" />
        <span className="about-hero__bloom about-hero__bloom--gold" />
      </div>

      <div className="about-hero__copy">
        <p className="about-hero__eyebrow">We think beyond the obvious.</p>
        <h1 id="about-hero-title" className="about-hero__title">
          A studio for businesses that refuse to stand still.
        </h1>
        <p className="about-hero__lede">
          Imagine Infinity Studio brings marketing, digital experiences, optimisation and AI
          together to help businesses adapt to a changing world.
        </p>
        <p className="about-hero__lede">
          We believe the best work happens when creative thinking meets technical execution — and
          both are connected to a real business objective.
        </p>
      </div>
    </section>
  );
}
