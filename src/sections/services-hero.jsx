import { useEffect, useRef } from "react";
import "./services-hero.css";

// Services page hero — "Four pillars. One connected studio." Art Deco × orbita, mirrored about
// the vertical axis and filling the first screen.
// A sunrise: gold rays fan up from the bottom centre behind a row of four stepped pillar
// plates (the four services, linking to their sections). Above them, the headline under a fan
// crest, between mirrored stepped setbacks; a faint mirrored star field and orbit sit behind;
// the whole frame is a double rule with stepped corners and keystones.
// Copy: content/site-copy.md (Services page — Hero), unchanged; pillar names are the four
// service titles used across the site.

const PILLARS = [
  { n: "01", name: "Marketing", href: "#svc-marketing" },
  { n: "02", name: "Website & CRM", href: "#svc-website-crm" },
  { n: "03", name: "Optimisation", href: "#svc-optimisation" },
  { n: "04", name: "AI", href: "#svc-ai" },
];

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 4093;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 20 }, () => ({
    x: 3 + rand() * 40,
    y: 4 + rand() * 70,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.16 + rand() * 0.36,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan crest: ribs under two arcs and a solid hub, standing on its base line.
function Fan() {
  const ribs = [18, 36, 54, 72, 90, 108, 126, 144, 162];
  return (
    <svg className="services-hero__fan" viewBox="0 0 120 62" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 14 * Math.cos(a)).toFixed(2)}
            y1={(60 - 14 * Math.sin(a)).toFixed(2)}
            x2={(60 + 47 * Math.cos(a)).toFixed(2)}
            y2={(60 - 47 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="services-hero__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// Sunrise behind the pillars: rays every 7.5° from the bottom centre, horizontals omitted.
// Ray i mirrors ray 22 − i, so the long/short rhythm is symmetric.
function Sunrise() {
  const rays = Array.from({ length: 23 }, (_, i) => 180 + 7.5 * (i + 1));
  return (
    <svg className="services-hero__sunrise" viewBox="-1000 -1000 2000 1000" focusable="false">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r1 = i % 2 ? 620 : 1000;
        return (
          <line
            key={i}
            x1={(150 * Math.cos(a)).toFixed(2)}
            y1={(150 * Math.sin(a)).toFixed(2)}
            x2={(r1 * Math.cos(a)).toFixed(2)}
            y2={(r1 * Math.sin(a)).toFixed(2)}
            className={i % 2 ? "services-hero__ray--short" : undefined}
          />
        );
      })}
      <path d="M -150 0 A 150 150 0 0 1 150 0" className="services-hero__sun" />
      <path d="M -170 0 A 170 170 0 0 1 170 0" className="services-hero__sun services-hero__sun--outer" />
    </svg>
  );
}

// Stepped setback: four nested stepped brackets opening toward the centre. Drawn once for the
// left; the right is the same element mirrored in CSS.
function Setback({ side }) {
  const steps = [0, 9, 18, 27];
  return (
    <svg className={`services-hero__setback services-hero__setback--${side}`} viewBox="0 0 80 360" focusable="false">
      {steps.map((k, i) => (
        <path
          key={k}
          d={`M 80 ${k} H ${40 + k} V ${60 + k} H ${16 + k} V ${300 - k} H ${40 + k} V ${360 - k} H 80`}
          className={i % 2 ? "services-hero__setback-inner" : undefined}
        />
      ))}
    </svg>
  );
}

export default function ServicesHero() {
  const ref = useRef(null);

  // Stately entrance on load: ornament draws out from the centre, copy rises in. Everything is
  // at rest without JS; automated renderers and reduced-motion visitors see it still.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still = navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
    el.classList.add("services-hero--armed");
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => el.classList.add("services-hero--in"))
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section
      ref={ref}
      id="services-hero"
      data-design-node="services-hero"
      className="services-hero"
      aria-labelledby="services-hero-title"
    >
      <div className="services-hero__backdrop" aria-hidden="true">
        <div className="services-hero__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="services-hero__orbit" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="150" />
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="services-hero__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="services-hero__target" />
        </svg>
        <Sunrise />
        <Setback side="left" />
        <Setback side="right" />
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="services-hero__frame" aria-hidden="true">
        <span className="services-hero__corner services-hero__corner--tl" />
        <span className="services-hero__corner services-hero__corner--tr" />
        <span className="services-hero__corner services-hero__corner--bl" />
        <span className="services-hero__corner services-hero__corner--br" />
        <span className="services-hero__keystone services-hero__keystone--top" />
        <span className="services-hero__keystone services-hero__keystone--bottom" />
      </div>

      <div className="services-hero__head">
        <div className="services-hero__crest" aria-hidden="true">
          <Fan />
        </div>

        <p className="services-hero__eyebrow">
          <span className="services-hero__eyebrow-rule" aria-hidden="true" />
          <span className="services-hero__eyebrow-text">Services</span>
          <span className="services-hero__eyebrow-rule" aria-hidden="true" />
        </p>

        <h1 id="services-hero-title" className="services-hero__title">
          <span className="services-hero__line">Four pillars.</span>{" "}
          <span className="services-hero__line">One connected studio.</span>
        </h1>

        <span className="services-hero__chevrons" aria-hidden="true" />

        <p className="services-hero__statement">
          We don&rsquo;t just make things look better. We make businesses work better.
        </p>
        <p className="services-hero__lede">
          Explore the creative, digital and intelligent capabilities that help ambitious businesses
          stand out and move forward.
        </p>
      </div>

      <nav className="services-hero__pillars" aria-label="The four pillars">
        <ul>
          {PILLARS.map((p) => (
            <li key={p.n}>
              <a className="services-hero__pillar" href={p.href}>
                <span className="services-hero__pillar-n">{p.n}</span>
                <span className="services-hero__pillar-name">{p.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
