import { useEffect, useRef } from "react";
import "./founder.css";

// About · A note from the founder. Art Deco × orbita, mirrored about the vertical axis:
// a double-ruled frame with stepped corners and keystones, a faint mirrored star field and a
// thin orbit behind a stepped (ziggurat-topped) portrait portal at the centre. The letter is
// split into two columns flanking the portrait, joined by the portal like a triptych; the
// signature sits beneath on a chevron-tipped double rule. On phones it stacks: crown, heading,
// portrait, letter, signature — all centred.
// The owner has not supplied the portrait yet, so the portal is a labelled placeholder.
// Copy: content/site-copy.md (About · A note from the founder), unchanged.

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 18 }, () => ({
    x: 3 + rand() * 42,
    y: 4 + rand() * 92,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.4,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan crowning the eyebrow: ribs under two arcs and a solid keystone hub.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="founder__fan" viewBox="0 0 120 64" focusable="false">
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="founder__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// The portrait portal, drawn in a 300 × 400 box: a ziggurat-stepped top, a double gold rule
// (outer + inner outline), a sunburst rising from the base and a fan arch — all symmetric.
const OUTER = "M0 60 H40 V30 H80 V0 H220 V30 H260 V60 H300 V400 H0 Z";
const INNER = "M10 70 H50 V40 H90 V10 H210 V40 H250 V70 H290 V390 H10 Z";

function Portal() {
  const rays = Array.from({ length: 17 }, (_, i) => 180 + i * 11.25);
  return (
    <svg className="founder__portal" viewBox="0 0 300 400" preserveAspectRatio="none" focusable="false">
      <defs>
        <linearGradient id="founder-portal-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1A24" />
          <stop offset="0.7" stopColor="#0E1A24" />
          <stop offset="1" stopColor="#0B5E51" stopOpacity="0.55" />
        </linearGradient>
        <clipPath id="founder-portal-clip">
          <path d={INNER} />
        </clipPath>
      </defs>
      <path d={OUTER} className="founder__portal-back" />
      <path d={INNER} fill="url(#founder-portal-ground)" />
      <g clipPath="url(#founder-portal-clip)" className="founder__portal-burst">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={(150 + 46 * Math.cos(a)).toFixed(2)}
              y1={(330 + 46 * Math.sin(a)).toFixed(2)}
              x2={(150 + 360 * Math.cos(a)).toFixed(2)}
              y2={(330 + 360 * Math.sin(a)).toFixed(2)}
              className={i % 2 ? "founder__ray--short" : undefined}
            />
          );
        })}
        <path d="M 104 330 A 46 46 0 0 1 196 330" />
        <path d="M 60 140 A 90 90 0 0 1 240 140" className="founder__portal-arch" />
        <path d="M 72 140 A 78 78 0 0 1 228 140" className="founder__portal-arch" />
      </g>
      <path d={OUTER} className="founder__portal-rule" />
      <path d={INNER} className="founder__portal-rule founder__portal-rule--inner" />
      {/* Two thin rules across the base, above the caption. */}
      <path d="M10 330 H290 M10 336 H290" className="founder__portal-rule founder__portal-rule--fine" />
    </svg>
  );
}

// Chevron-tipped double rule (one half; the right half mirrors it in CSS).
function Flank({ side }) {
  return <span className={`founder__flank founder__flank--${side}`} aria-hidden="true" />;
}

export default function Founder() {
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
    el.classList.add("founder--armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("founder--in");
          io.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="founder" data-design-node="founder" className="founder" aria-labelledby="founder-title">
      <div className="founder__backdrop" aria-hidden="true">
        <div className="founder__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="founder__orbits" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="150" />
          <ellipse rx="400" ry="400" className="founder__orbit-faint" />
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="founder__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="founder__target" />
        </svg>
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="founder__frame" aria-hidden="true">
        <span className="founder__corner founder__corner--tl" />
        <span className="founder__corner founder__corner--tr" />
        <span className="founder__corner founder__corner--bl" />
        <span className="founder__corner founder__corner--br" />
        <span className="founder__keystone founder__keystone--top" />
        <span className="founder__keystone founder__keystone--bottom" />
      </div>

      <div className="founder__inner">
        <header className="founder__head">
          <div className="founder__crown" aria-hidden="true">
            <Fan />
          </div>
          <p className="founder__eyebrow">
            <Flank side="left" />
            <span className="founder__eyebrow-text">A note from the founder</span>
            <Flank side="right" />
          </p>
          <h2 id="founder-title" className="founder__title">
            <span className="founder__line">Built on a</span>{" "}
            <span className="founder__line">bigger vision.</span>
          </h2>
        </header>

        <div className="founder__triptych">
          <div className="founder__col founder__col--left">
            <p className="founder__lead">I'm Mohit Shaw, founder of Imagine Infinity Studio.</p>
            <p>
              I started this studio with the belief that businesses deserve more than disconnected
              services and conventional solutions.
            </p>
          </div>

          <figure className="founder__portrait media-placeholder" aria-label="Image coming soon: portrait of Mohit Shaw, founder">
            <Portal />
            <figcaption className="founder__caption">
              <span className="founder__caption-label">Portrait</span>
              <span>Mohit Shaw — photo coming soon</span>
            </figcaption>
          </figure>

          <div className="founder__col founder__col--right">
            <p>
              My vision is to bring creativity, digital growth and intelligent technology together —
              building a studio that can help businesses not only compete in today's world, but
              prepare for what comes next.
            </p>
            <p className="founder__close">We're just getting started.</p>
          </div>
        </div>

        <p className="founder__sign">
          <Flank side="left" />
          <span className="founder__sign-text">
            <strong className="founder__name">Mohit Shaw</strong>
            <span className="founder__role">Founder, Imagine Infinity Studio</span>
          </span>
          <Flank side="right" />
        </p>
      </div>
    </section>
  );
}
