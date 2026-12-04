import { useEffect, useRef } from "react";
import "./about-hero.css";
import { starPath } from "../lib/ornament.js";

// About page hero — "We think beyond the obvious." Visual-first redesign
// (content/decisions.md §1d, batch 3).
// The central visual is the Earth film's own West Bengal still (assets/film/4-bengal-16x9.jpg on
// landscape, 4-bengal-9x16.jpg on portrait — protected, shown untouched) behind a flat ink tint
// that keeps every line of text ≥ 4.5:1. Over it, mirrored about the vertical axis: survey
// brackets marking the centre of the map, the one stepped double-ruled frame, a fan crowning the
// headline (the section's only sunburst), the cream headline with its key words in gold, and the
// two paragraphs set as a mirrored pair on the floor of the frame.
// Copy: content/site-copy.md (About — Hero), word for word, in full. The image is decorative
// (alt=""); its credits are in the footer.

const n = (v) => +v.toFixed(2);

function stillMode() {
  try {
    if (navigator.webdriver === true) return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}

// The headline's crown: a fan of ribs under two arcs and a star keystone, drawn from the centre.
function Fan() {
  const ribs = Array.from({ length: 11 }, (_, i) => 15 + i * 15); // 15° … 165°
  return (
    <svg className="about-hero__fan" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="about-hero__draw" d="M 8 100 A 92 92 0 0 1 192 100" pathLength="1" />
      <path className="about-hero__draw about-hero__fine" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="1" />
      <path className="about-hero__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      {ribs.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            className={`about-hero__draw${i % 2 ? " about-hero__fine" : ""}`}
            style={{ "--i": Math.abs(i - 5) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + 78 * Math.cos(a))}
            y2={n(100 - 78 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="about-hero__draw" d="M 0 101 H 200" pathLength="1" />
      <path className="about-hero__fan-core" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Survey marks over the map (orbita): a thin ring with target brackets on its four axes, drawn
// as two mirrored halves from the top centre.
function Survey() {
  const r = 300;
  const b = 12;
  const t = 26;
  const bracket = (x, y, sx, sy) => `M ${x + sx * t} ${y + sy * (t - b)} V ${y + sy * t} H ${x + sx * (t - b)}`;
  const target = (x, y) =>
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]
      .map(([sx, sy]) => bracket(x, y, sx, sy))
      .join(" ");
  return (
    <svg className="about-hero__survey" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
      <path className="about-hero__draw about-hero__ring" d={`M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r}`} pathLength="1" />
      <path className="about-hero__draw about-hero__ring" d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r}`} pathLength="1" />
      <path className="about-hero__draw about-hero__ring about-hero__ring--wide" d="M 0 -440 A 440 440 0 0 0 0 440" pathLength="1" />
      <path className="about-hero__draw about-hero__ring about-hero__ring--wide" d="M 0 -440 A 440 440 0 0 1 0 440" pathLength="1" />
      <path className="about-hero__target" d={`${target(-r, 0)} ${target(r, 0)} ${target(0, -r)} ${target(0, r)}`} />
    </svg>
  );
}

export default function AboutHero() {
  const ref = useRef(null);

  // Stately entrance on load: the map settles, ornament draws in from the centre, the copy rises.
  // Everything is at rest without JS; automated renderers and reduced-motion visitors see the
  // finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMode()) return undefined;
    el.dataset.reveal = "pending";
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => {
        el.dataset.reveal = "done";
      });
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, []);

  return (
    <section
      ref={ref}
      id="about-hero"
      data-design-node="about-hero"
      className="about-hero"
      aria-labelledby="about-hero-title"
    >
      {/* the central visual: the film's West Bengal still, untouched, under a flat ink tint */}
      <div className="about-hero__media" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/film/4-bengal-9x16.jpg" width="1080" height="1920" />
          <img
            className="about-hero__img"
            src="/assets/film/4-bengal-16x9.jpg"
            alt=""
            width="1920"
            height="1080"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <span className="about-hero__tint" />
        <Survey />
      </div>

      {/* the one frame: double rule, stepped corners, four-point-star keystones */}
      <div className="about-hero__frame" aria-hidden="true">
        <span className="about-hero__step about-hero__step--tl" />
        <span className="about-hero__step about-hero__step--tr" />
        <span className="about-hero__step about-hero__step--bl" />
        <span className="about-hero__step about-hero__step--br" />
        <span className="about-hero__keystone about-hero__keystone--top" />
        <span className="about-hero__keystone about-hero__keystone--bottom" />
      </div>

      <header className="about-hero__head">
        <Fan />

        <p className="about-hero__eyebrow">
          <span className="about-hero__rule about-hero__rule--left" aria-hidden="true" />
          <span className="about-hero__eyebrow-text">About</span>
          <span className="about-hero__rule about-hero__rule--right" aria-hidden="true" />
        </p>

        <h1 id="about-hero-title" className="about-hero__title">
          <span className="about-hero__line">We think</span>{" "}
          <span className="about-hero__line about-hero__line--key">beyond the obvious.</span>
        </h1>

        <span className="about-hero__chevron" aria-hidden="true" />

        <p className="about-hero__subtitle">A studio for businesses that refuse to stand still.</p>
      </header>

      <div className="about-hero__body">
        <p className="about-hero__text about-hero__text--left">
          Imagine Infinity Studio brings marketing, digital experiences, optimisation and AI
          together to help businesses adapt to a changing world.
        </p>
        <span className="about-hero__spine" aria-hidden="true" />
        <p className="about-hero__text about-hero__text--right">
          We believe the best work happens when creative thinking meets technical execution — and
          both are connected to a real business objective.
        </p>
      </div>
    </section>
  );
}
