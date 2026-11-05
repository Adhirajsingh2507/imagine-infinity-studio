import { useEffect, useRef } from "react";
import "./work-hero.css";

// Work page hero — "Ideas are only the beginning." Art Deco × orbita, mirrored about the
// vertical axis and filling the first screen under the nav.
// A stage: a tall stepped (ziggurat) portal stands at the centre with the headline inside it;
// a faint sunburst radiates from behind the headline; mirrored setback towers rise from the
// floor at either side; a mirrored star field and an orbit sit behind; the whole frame is a
// double rule with stepped corners and keystones.
// Copy: content/site-copy.md (Page 03 — Our Work, Hero), unchanged.

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 7121;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 18 }, () => ({
    x: 3 + rand() * 40,
    y: 4 + rand() * 62,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.16 + rand() * 0.34,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Full sunburst: 48 rays every 7.5°, long/short alternating; ray i mirrors ray (48 − i) % 48.
function Sunburst() {
  const rays = Array.from({ length: 48 }, (_, i) => 7.5 * i);
  return (
    <svg className="work-hero__sunburst" viewBox="-1000 -1000 2000 2000" focusable="false">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r0 = 260;
        const r1 = i % 2 ? 640 : 1000;
        return (
          <line
            key={deg}
            x1={(r0 * Math.cos(a)).toFixed(2)}
            y1={(r0 * Math.sin(a)).toFixed(2)}
            x2={(r1 * Math.cos(a)).toFixed(2)}
            y2={(r1 * Math.sin(a)).toFixed(2)}
            className={i % 2 ? "work-hero__ray--short" : undefined}
          />
        );
      })}
      <circle r="230" className="work-hero__halo" />
      <circle r="250" className="work-hero__halo work-hero__halo--outer" />
    </svg>
  );
}

// Stepped portal: three nested ziggurat arches. Only horizontal and vertical segments, so it
// stretches to any frame (preserveAspectRatio="none") and stays stepped; strokes don't scale.
function Portal() {
  const arch = (k) =>
    `M ${k} 1000 V ${200 + k} H ${70 + k} V ${130 + k} H ${140 + k} V ${65 + k} ` +
    `H ${210 + k} V ${k} H ${790 - k} V ${65 + k} H ${860 - k} V ${130 + k} ` +
    `H ${930 - k} V ${200 + k} H ${1000 - k} V 1000`;
  return (
    <svg className="work-hero__portal" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
      <path d={arch(0)} />
      <path d={arch(10)} className="work-hero__portal-inner" />
      <path d={arch(28)} className="work-hero__portal-ghost" />
    </svg>
  );
}

// Setback towers on the floor: a tall stepped skyscraper with a shorter one beside it, each
// with a spire and window ribs. Drawn once for the left; the right is the same mirrored in CSS.
function Towers({ side }) {
  return (
    <svg className={`work-hero__towers work-hero__towers--${side}`} viewBox="0 0 240 420" focusable="false">
      {/* tall tower */}
      <path d="M 110 420 V 150 H 122 V 110 H 134 V 70 H 158 V 110 H 170 V 150 H 182 V 420" />
      <path d="M 146 70 V 20" className="work-hero__spire" />
      <path d="M 134 140 V 420 M 146 110 V 420 M 158 110 V 420 M 170 140 V 420" className="work-hero__ribs" />
      {/* short tower */}
      <path d="M 20 420 V 250 H 34 V 220 H 50 V 196 H 70 V 220 H 86 V 250 H 100 V 420" />
      <path d="M 44 260 V 420 M 60 220 V 420 M 76 260 V 420" className="work-hero__ribs" />
      {/* plinth: double rule */}
      <path d="M 0 412 H 240 M 0 418 H 240" className="work-hero__plinth" />
    </svg>
  );
}

export default function WorkHero() {
  const ref = useRef(null);

  // Stately entrance on load: ornament draws out from the centre, copy rises in. Everything is
  // at rest without JS; automated renderers and reduced-motion visitors see it still.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still = navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
    el.classList.add("work-hero--armed");
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => el.classList.add("work-hero--in"))
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section
      ref={ref}
      id="work-hero"
      data-design-node="work-hero"
      className="work-hero"
      aria-labelledby="work-hero-title"
    >
      <div className="work-hero__backdrop" aria-hidden="true">
        <div className="work-hero__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="work-hero__orbit" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="120" />
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="work-hero__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="work-hero__target" />
        </svg>
        <div className="work-hero__burst">
          <Sunburst />
        </div>
        <Portal />
        <Towers side="left" />
        <Towers side="right" />
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="work-hero__frame" aria-hidden="true">
        <span className="work-hero__corner work-hero__corner--tl" />
        <span className="work-hero__corner work-hero__corner--tr" />
        <span className="work-hero__corner work-hero__corner--bl" />
        <span className="work-hero__corner work-hero__corner--br" />
        <span className="work-hero__keystone work-hero__keystone--top" />
        <span className="work-hero__keystone work-hero__keystone--bottom" />
      </div>

      <div className="work-hero__head">
        <p className="work-hero__eyebrow">
          <span className="work-hero__eyebrow-rule" aria-hidden="true" />
          <span className="work-hero__eyebrow-text">Selected work</span>
          <span className="work-hero__eyebrow-rule" aria-hidden="true" />
        </p>

        <h1 id="work-hero-title" className="work-hero__title">
          <span className="work-hero__line">Ideas are only</span>{" "}
          <span className="work-hero__line">the beginning.</span>
        </h1>

        <span className="work-hero__chevrons" aria-hidden="true" />

        <p className="work-hero__lede">
          Explore the campaigns, content and digital experiences we&rsquo;ve created for businesses
          with different ambitions.
        </p>

        {/* Cascade of three chevrons pointing down toward the work below. */}
        <span className="work-hero__cascade" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </section>
  );
}
