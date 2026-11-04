import "./work-hero.css";

// Work page hero — "Work creates trust". Matches the mockup's Work board: a small label, a
// thin-serif title and one short line of copy, set left on a mostly empty dark ground. The
// light is the only decorative device: two enormous, static radial blooms (violet + peach-gold)
// that drift slowly on transform/opacity. The light layer is decorative (aria-hidden).
export default function WorkHero() {
  return (
    <section
      id="work-hero"
      data-design-node="work-hero"
      className="work-hero"
      aria-labelledby="work-hero-title"
    >
      <div className="work-hero__light" aria-hidden="true">
        <span className="work-hero__bloom work-hero__bloom--violet" />
        <span className="work-hero__bloom work-hero__bloom--gold" />
      </div>

      <div className="work-hero__copy">
        <p className="work-hero__eyebrow">Selected work</p>
        <h1 id="work-hero-title" className="work-hero__title">
          Ideas are only the beginning.
        </h1>
        <p className="work-hero__lede">
          Explore the campaigns, content and digital experiences we&rsquo;ve created for businesses
          with different ambitions.
        </p>
      </div>
    </section>
  );
}
