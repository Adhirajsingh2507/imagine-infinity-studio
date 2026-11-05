import { useEffect, useRef } from "react";
import "./services-cta.css";

// Services · Final CTA — "Have a challenge in mind?" Art Deco × orbita, mirrored about the
// vertical axis and filling the viewport.
// The page closes on a portal: a tall double-ruled doorway crowned by three stepped tiers and a
// fan, with faint gold rays fanning out from behind the crown. Mirrored chevron columns stand
// either side; a faint mirrored star field and an orbit sit behind; the whole frame is held in
// a double rule with stepped corners and keystones. The single action is a double-ruled plate.
// Copy: content/site-copy.md (Services page — Final CTA), unchanged.

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 211;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 18 }, () => ({
    x: 3 + rand() * 40,
    y: 4 + rand() * 90,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.18 + rand() * 0.38,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan on the crown: ribs under two arcs, a solid keystone hub, standing on its base line.
function Fan() {
  const ribs = [15, 33, 51, 69, 90, 111, 129, 147, 165];
  return (
    <svg className="services-cta__fan" viewBox="0 0 120 62" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 13 * Math.cos(a)).toFixed(2)}
            y1={(60 - 13 * Math.sin(a)).toFixed(2)}
            x2={(60 + 47 * Math.cos(a)).toFixed(2)}
            y2={(60 - 47 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 47 60 A 13 13 0 0 1 73 60 Z" className="services-cta__fan-core" />
    </svg>
  );
}

// Rays fanning up from the crown (origin at the bottom centre of the box). 19 rays every 9°,
// horizontals omitted; ray i mirrors ray 18 − i (same parity), so the long/short rhythm is
// symmetric too.
function Rays() {
  const rays = Array.from({ length: 19 }, (_, i) => 180 + 9 * (i + 1));
  return (
    <svg className="services-cta__rays" viewBox="-1000 -1000 2000 1000" focusable="false">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r0 = 90;
        const r1 = i % 2 ? 640 : 1000;
        return (
          <line
            key={i}
            x1={(r0 * Math.cos(a)).toFixed(2)}
            y1={(r0 * Math.sin(a)).toFixed(2)}
            x2={(r1 * Math.cos(a)).toFixed(2)}
            y2={(r1 * Math.sin(a)).toFixed(2)}
            className={i % 2 ? "services-cta__ray--short" : undefined}
          />
        );
      })}
    </svg>
  );
}

// A column of stacked chevrons pointing up, between two double rules. Drawn once per side; the
// right column is the left one mirrored in CSS.
function ChevronColumn({ side }) {
  const id = `services-cta-chev-${side}`;
  return (
    <svg
      className={`services-cta__column services-cta__column--${side}`}
      viewBox="0 0 40 400"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
    >
      <defs>
        <pattern id={id} width="40" height="28" patternUnits="userSpaceOnUse" y="0">
          <path d="M 8 20 L 20 8 L 32 20" />
          <path d="M 13 25 L 20 18 L 27 25" className="services-cta__chev-inner" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="40" height="400" fill={`url(#${id})`} className="services-cta__chev-fill" />
    </svg>
  );
}

export default function ServicesCta() {
  const ref = useRef(null);

  // Stately reveal when the section scrolls in. Content is visible without JS; automated
  // renderers (navigator.webdriver) and reduced-motion visitors see it at rest immediately.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still =
      navigator.webdriver ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
    el.classList.add("services-cta--armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("services-cta--in");
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="services-cta"
      data-design-node="services-cta"
      className="services-cta"
      aria-labelledby="services-cta-title"
    >
      <div className="services-cta__backdrop" aria-hidden="true">
        <div className="services-cta__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="services-cta__orbit" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="120" />
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="services-cta__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="services-cta__target" />
        </svg>
        <ChevronColumn side="left" />
        <ChevronColumn side="right" />
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="services-cta__frame" aria-hidden="true">
        <span className="services-cta__corner services-cta__corner--tl" />
        <span className="services-cta__corner services-cta__corner--tr" />
        <span className="services-cta__corner services-cta__corner--bl" />
        <span className="services-cta__corner services-cta__corner--br" />
        <span className="services-cta__keystone services-cta__keystone--top" />
        <span className="services-cta__keystone services-cta__keystone--bottom" />
      </div>

      <div className="services-cta__portal">
        <div className="services-cta__crown" aria-hidden="true">
          <div className="services-cta__apex">
            <Rays />
            <Fan />
          </div>
          <span className="services-cta__tier services-cta__tier--3" />
          <span className="services-cta__tier services-cta__tier--2" />
          <span className="services-cta__tier services-cta__tier--1" />
        </div>

        <div className="services-cta__door">
          <span className="services-cta__chevrons services-cta__chevrons--top" aria-hidden="true" />

          <h2 id="services-cta-title" className="services-cta__title">
            <span className="services-cta__line">Have a challenge</span>{" "}
            <span className="services-cta__line">in mind?</span>
          </h2>

          <p className="services-cta__lede">
            Tell us what you&rsquo;re trying to solve. We&rsquo;ll explore the right way to build it.
          </p>

          <a className="button services-cta__action" href="contact.html">
            <span className="services-cta__action-text">Let&rsquo;s Talk</span>
            <svg
              className="services-cta__arrow"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4.5 11.5L11 5M6 5h5v5" />
            </svg>
          </a>

          <span className="services-cta__chevrons services-cta__chevrons--bottom" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
