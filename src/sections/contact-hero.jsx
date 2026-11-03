import "./contact-hero.css";

// Contact page hero — "Contact creates action". A short, centred column on a mostly empty dark
// ground; the only decoration is two enormous, static radial blooms (violet + peach-gold) that
// drift slowly on transform/opacity. One call to action leads down to the enquiry form.
export default function ContactHero() {
  return (
    <section id="contact-hero" data-design-node="contact-hero" className="contact-hero" aria-labelledby="contact-hero-title">
      <div className="contact-hero__light" aria-hidden="true">
        <span className="contact-hero__bloom contact-hero__bloom--violet" />
        <span className="contact-hero__bloom contact-hero__bloom--gold" />
      </div>

      <div className="contact-hero__copy">
        <p className="contact-hero__eyebrow">Everything starts somewhere.</p>
        <h1 id="contact-hero-title" className="contact-hero__title">
          Tell us what you’re imagining.
        </h1>
        <p className="contact-hero__lede">
          A brand to build. A digital experience to create. A process to optimise. An idea for AI.
          <span className="contact-hero__lede-end">Let’s explore what’s possible.</span>
        </p>
        <a className="button contact-hero__cta" href="#enquiry">
          Start the Conversation <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
