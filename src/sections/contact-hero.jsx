import "./contact-hero.css";

// Contact page hero — "Contact creates action". Art Deco × orbita, strictly mirrored about the
// vertical axis: a double-ruled frame with stepped corners, a sunburst radiating from behind
// the headline, thin orbit rings with target brackets, a mirrored star field, the four
// invitations in a row of stepped tiles, and a cascade of chevrons pointing down to the form.
// Copy is from content/site-copy.md (Contact · Hero), unchanged; the call to action leads to the
// enquiry form below (its own label, "Start the Conversation").

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 23;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 24 }, () => ({
    x: 2 + rand() * 44,
    y: 2 + rand() * 94,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.22 + rand() * 0.42,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Full sunburst behind the headline: 24 rays, alternating long and short, symmetric about both
// axes, with two concentric rings at the hub.
function Sunburst() {
  const rays = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg className="contact-hero__sunburst" viewBox="-500 -500 1000 1000" focusable="false">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r0 = 170;
        const r1 = i % 2 ? 330 : 490;
        return (
          <line
            key={deg}
            x1={(r0 * Math.cos(a)).toFixed(2)}
            y1={(r0 * Math.sin(a)).toFixed(2)}
            x2={(r1 * Math.cos(a)).toFixed(2)}
            y2={(r1 * Math.sin(a)).toFixed(2)}
            className={i % 2 ? "contact-hero__ray--short" : undefined}
          />
        );
      })}
      <circle r="150" />
      <circle r="160" className="contact-hero__ring-fine" />
    </svg>
  );
}

// Fan crowning the eyebrow: a half-disc of ribs under two arcs and a solid keystone.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="contact-hero__fan" viewBox="0 0 120 64" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 14 * Math.cos(a)).toFixed(2)}
            y1={(60 - 14 * Math.sin(a)).toFixed(2)}
            x2={(60 + 48 * Math.cos(a)).toFixed(2)}
            y2={(60 - 48 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="contact-hero__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// Three nested chevrons pointing down — towards the enquiry form.
function Chevrons() {
  return (
    <svg className="contact-hero__chevrons" viewBox="0 0 48 40" focusable="false">
      <path d="M4 4 L24 16 L44 4" />
      <path d="M10 14 L24 23 L38 14" />
      <path d="M16 24 L24 29 L32 24" />
    </svg>
  );
}

const INVITATIONS = ["A brand to build.", "A digital experience to create.", "A process to optimise.", "An idea for AI."];
const NUMERALS = ["I", "II", "III", "IV"];

export default function ContactHero() {
  return (
    <section id="contact-hero" data-design-node="contact-hero" className="contact-hero" aria-labelledby="contact-hero-title">
      <div className="contact-hero__backdrop" aria-hidden="true">
        <div className="contact-hero__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <div className="contact-hero__burst-wrap">
          <Sunburst />
        </div>
        <svg className="contact-hero__orbits" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="128" />
          <ellipse rx="420" ry="420" className="contact-hero__orbit-faint" />
          {/* orbita-style target brackets, mirrored left and right on the wide orbit */}
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="contact-hero__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="contact-hero__target" />
        </svg>
      </div>

      {/* Double-ruled frame, stepped at each corner, doubled-diamond keystone on top. */}
      <div className="contact-hero__frame" aria-hidden="true">
        <span className="contact-hero__corner contact-hero__corner--tl" />
        <span className="contact-hero__corner contact-hero__corner--tr" />
        <span className="contact-hero__corner contact-hero__corner--bl" />
        <span className="contact-hero__corner contact-hero__corner--br" />
        <span className="contact-hero__keystone" />
      </div>

      <div className="contact-hero__inner">
        <div className="contact-hero__crown" aria-hidden="true">
          <Fan />
        </div>

        <p className="contact-hero__eyebrow">
          <span className="contact-hero__flank contact-hero__flank--left" aria-hidden="true" />
          <span className="contact-hero__eyebrow-text">Everything starts somewhere.</span>
          <span className="contact-hero__flank contact-hero__flank--right" aria-hidden="true" />
        </p>

        <h1 id="contact-hero-title" className="contact-hero__title">
          <span className="contact-hero__line">Tell us what</span>{" "}
          <span className="contact-hero__line">you’re imagining.</span>
        </h1>

        <p className="contact-hero__invitations">
          {INVITATIONS.map((text, i) => (
            <span key={text} className="contact-hero__tile">
              <span className="contact-hero__numeral" aria-hidden="true">{NUMERALS[i]}</span>
              <span className="contact-hero__tile-text">{text}</span>{" "}
            </span>
          ))}
        </p>

        <p className="contact-hero__close">Let’s explore what’s possible.</p>

        <a className="button contact-hero__cta" href="#enquiry">
          Start the Conversation
        </a>

        <div className="contact-hero__descend" aria-hidden="true">
          <Chevrons />
        </div>
      </div>
    </section>
  );
}
