import { useEffect, useRef } from "react";
import "./founder.css";
import { starPath } from "../lib/ornament.js";

// About · A note from the founder. Visual-first redesign (content/decisions.md §1d, batch 3).
// Mirrored about the vertical axis inside the section's one stepped, double-ruled frame:
// a fan crowning the heading (the section's only sunburst), the cream headline with its key
// words in gold, then the central visual — a larger, ziggurat-stepped portrait portal — flanked
// symmetrically by the founder's note (left) and his vision statement (right), and the signature
// beneath on a chevron-tipped double rule. On phones it stacks, centred: crown, heading,
// portrait, note, vision, signature.
// The owner has not supplied the portrait yet, so the portal is a labelled placeholder
// ("Mohit Shaw — photo coming soon") carrying only line ornament and his initials.
// Copy: content/site-copy.md (About · A note from the founder), word for word, in full.

const n = (v) => +v.toFixed(2);

function stillMode() {
  try {
    if (navigator.webdriver === true) return true;
    if (!("IntersectionObserver" in window)) return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return true;
  }
}

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 16 }, () => ({
    x: 3 + rand() * 40,
    y: 4 + rand() * 92,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.18 + rand() * 0.36,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// The heading's crown: ribs under two arcs and a four-point-star hub, drawn from the centre.
function Fan() {
  const ribs = Array.from({ length: 11 }, (_, i) => 15 + i * 15); // 15° … 165°
  return (
    <svg className="founder__fan" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="founder__draw" d="M 8 100 A 92 92 0 0 1 192 100" pathLength="1" />
      <path className="founder__draw founder__fine" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="1" />
      <path className="founder__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      {ribs.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            className={`founder__draw${i % 2 ? " founder__fine" : ""}`}
            style={{ "--i": Math.abs(i - 5) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + 78 * Math.cos(a))}
            y2={n(100 - 78 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="founder__draw" d="M 0 101 H 200" pathLength="1" />
      <path className="founder__fan-core" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// The portrait portal in a 300 × 400 box. Each outline is drawn as two mirrored halves that
// start at the top centre, so the stepped double rule draws outward from the axis.
const OUTER_L = "M150 0 H80 V30 H40 V60 H0 V400 H150";
const OUTER_R = "M150 0 H220 V30 H260 V60 H300 V400 H150";
const INNER_L = "M150 10 H90 V40 H50 V70 H10 V390 H150";
const INNER_R = "M150 10 H210 V40 H250 V70 H290 V390 H150";
const BACK = "M0 60 H40 V30 H80 V0 H220 V30 H260 V60 H300 V400 H0 Z";
// The arched niche (double arch over two pilasters), and three flutes per side.
const NICHE_L = "M150 96 A 92 92 0 0 0 58 188 V330";
const NICHE_R = "M150 96 A 92 92 0 0 1 242 188 V330";
const NICHE2_L = "M150 108 A 80 80 0 0 0 70 188 V330";
const NICHE2_R = "M150 108 A 80 80 0 0 1 230 188 V330";
const FLUTES = [24, 32, 40];

function Portal() {
  return (
    <svg className="founder__portal" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={BACK} className="founder__portal-back" />
      <g className="founder__niche">
        <path className="founder__draw" d={NICHE_L} pathLength="1" />
        <path className="founder__draw" d={NICHE_R} pathLength="1" />
        <path className="founder__draw founder__fine" d={NICHE2_L} pathLength="1" />
        <path className="founder__draw founder__fine" d={NICHE2_R} pathLength="1" />
        {FLUTES.map((x, i) => (
          <g key={x} style={{ "--i": i + 2 }}>
            <path className="founder__draw founder__fine" d={`M${x} 330 V${110 + i * 12}`} pathLength="1" />
            <path className="founder__draw founder__fine" d={`M${300 - x} 330 V${110 + i * 12}`} pathLength="1" />
          </g>
        ))}
      </g>
      <path className="founder__draw founder__rule" d={OUTER_L} pathLength="1" />
      <path className="founder__draw founder__rule" d={OUTER_R} pathLength="1" />
      <path className="founder__draw founder__rule founder__rule--inner" d={INNER_L} pathLength="1" />
      <path className="founder__draw founder__rule founder__rule--inner" d={INNER_R} pathLength="1" />
      {/* Two fine rules across the base, above the caption. */}
      <path className="founder__draw founder__rule founder__rule--fine" d="M150 330 H10 M150 336 H10" pathLength="1" />
      <path className="founder__draw founder__rule founder__rule--fine" d="M150 330 H290 M150 336 H290" pathLength="1" />
      <path className="founder__portal-star" d={starPath(150, 0, 9)} />
    </svg>
  );
}

// Chevron-tipped double rule; the two sides mirror each other.
function Flank({ side }) {
  return <span className={`founder__flank founder__flank--${side}`} aria-hidden="true" />;
}

export default function Founder() {
  const ref = useRef(null);

  // Stately reveal once the section scrolls in. Content is at rest without JS; automated
  // renderers and reduced-motion visitors see the finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMode()) return undefined;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { threshold: 0.15 }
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
        </svg>
      </div>

      {/* The one frame: double rule, stepped corners, four-point-star keystones. */}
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
          <Fan />
          <p className="founder__eyebrow">
            <Flank side="left" />
            <span className="founder__eyebrow-text">A note from the founder</span>
            <Flank side="right" />
          </p>
          <h2 id="founder-title" className="founder__title">
            <span className="founder__line">Built on a</span>{" "}
            <span className="founder__line founder__line--key">bigger vision.</span>
          </h2>
        </header>

        <div className="founder__stage">
          <div className="founder__col founder__col--note">
            <p className="founder__lead">I'm Mohit Shaw, founder of Imagine Infinity Studio.</p>
            <p>
              I started this studio with the belief that businesses deserve more than disconnected
              services and conventional solutions.
            </p>
          </div>

          <figure className="founder__portrait media-placeholder" aria-label="Image coming soon: portrait of Mohit Shaw, founder">
            <Portal />
            <span className="founder__monogram" aria-hidden="true">MS</span>
            <figcaption className="founder__caption">
              <span className="founder__caption-label">Portrait</span>
              <span>Mohit Shaw — photo coming soon</span>
            </figcaption>
          </figure>

          <div className="founder__col founder__col--vision">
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
