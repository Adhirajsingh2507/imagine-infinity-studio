import { useEffect, useRef } from "react";
import Globe from "./globe.jsx";
import { infinityPath } from "../lib/ornament.js";
import "./home-hero.css";

// Home · Section 1 — Hero. "Home creates curiosity." Art Deco × orbita, mirrored about the
// vertical axis and filling the first screen.
// A poster in a double-ruled frame with stepped corners and keystones: a fan crowns the
// wide-tracked eyebrow, the headline is set big and tight in Anton (gilt with a solid
// champagne fallback), and at the centre of the composition the ray-marched planet rises
// inside a gold sunburst, ringed by a double halo and a thin orbit with target brackets.
// Chevron pilasters stand on either side; below the planet, the lede, the four pillars and
// two equal, double-ruled actions.
// Copy: content/site-copy.md (Home · Section 1 — Hero), unchanged. Everything decorative is
// aria-hidden; the globe is decorative too.

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 14 }, () => ({
    x: 4 + rand() * 38,
    y: 6 + rand() * 84,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.18 + rand() * 0.36,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan crowning the eyebrow: ribs under two arcs and a solid keystone hub.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="home-hero__fan" viewBox="0 0 120 64" focusable="false" aria-hidden="true">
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="home-hero__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// The sunburst behind the planet, in a 1000 × 1000 box centred on the planet. 48 rays every
// 7.5° (ray i mirrors ray 24 − i with the same parity, so the long/short rhythm is symmetric),
// a double gold halo just outside the disc, and a horizontal orbit with target brackets.
function Sunburst() {
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  return (
    <svg className="home-hero__burst" viewBox="-500 -500 1000 1000" focusable="false" aria-hidden="true">
      <defs>
        <radialGradient id="home-hero-glow" r="0.5">
          <stop offset="0.3" stopColor="#C9A227" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#0B5E51" stopOpacity="0.08" />
          <stop offset="1" stopColor="#0A0F14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="500" fill="url(#home-hero-glow)" />
      <g className="home-hero__rays">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const r0 = 236;
          const r1 = i % 2 ? 380 : 496;
          return (
            <line
              key={deg}
              x1={(r0 * Math.cos(a)).toFixed(2)}
              y1={(r0 * Math.sin(a)).toFixed(2)}
              x2={(r1 * Math.cos(a)).toFixed(2)}
              y2={(r1 * Math.sin(a)).toFixed(2)}
              className={i % 2 ? "home-hero__ray--short" : undefined}
            />
          );
        })}
      </g>
      {/* Double halo: the gilt ring at the limb and a finer ring outside it. */}
      <circle r="214" className="home-hero__halo" />
      <circle r="226" className="home-hero__halo home-hero__halo--outer" />
      {/* Eight-point stud ring between the halo and the rays. */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return (
          <rect
            key={i}
            x={(231 * Math.cos(a) - 3).toFixed(2)}
            y={(231 * Math.sin(a) - 3).toFixed(2)}
            width="6"
            height="6"
            className="home-hero__stud"
            transform={`rotate(45 ${(231 * Math.cos(a)).toFixed(2)} ${(231 * Math.sin(a)).toFixed(2)})`}
          />
        );
      })}
    </svg>
  );
}

function Orbit() {
  return (
    <svg className="home-hero__orbit" viewBox="-500 -500 1000 1000" focusable="false" aria-hidden="true">
      <path d={infinityPath(0, 0, 490, 100)} className="home-hero__ribbon" />
      <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="home-hero__target" />
      <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="home-hero__target" />
    </svg>
  );
}

// Chevron pilaster: a stepped double-ruled column with a stack of chevrons, mirrored per side.
function Pilaster({ side }) {
  return (
    <div className={`home-hero__pilaster home-hero__pilaster--${side}`} aria-hidden="true">
      <svg viewBox="0 0 40 400" preserveAspectRatio="xMidYMid meet" focusable="false">
        <path d="M 4 0 V 400 M 36 0 V 400" className="home-hero__pil-rule" />
        <path d="M 9 0 V 400 M 31 0 V 400" className="home-hero__pil-rule home-hero__pil-rule--inner" />
        {Array.from({ length: 9 }, (_, i) => {
          const y = 40 + i * 40;
          return <path key={i} d={`M 12 ${y} L 20 ${y - 10} L 28 ${y}`} className="home-hero__chevron" />;
        })}
      </svg>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      className="home-hero__arrow"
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
  );
}

export default function HomeHero() {
  const ref = useRef(null);

  // Stately entrance, played once the opening overlay (loader → gate → intro) has gone, so it
  // is never spent unseen behind it. Content is visible without JS; automated renderers
  // (navigator.webdriver) and reduced-motion visitors see it at rest immediately.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still =
      navigator.webdriver === true || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;

    el.classList.add("home-hero--armed");
    let raf = 0;
    let fallback = 0;
    const openingActive = () => !!document.querySelector("#opening:not([hidden]):not(.opening--done)");
    const play = () => {
      raf = requestAnimationFrame(() => el.classList.add("home-hero--in"));
    };

    if (!openingActive()) {
      play();
      return () => cancelAnimationFrame(raf);
    }
    const mo = new MutationObserver(() => {
      if (openingActive()) return;
      mo.disconnect();
      clearTimeout(fallback);
      play();
    });
    mo.observe(document.getElementById("root") ?? document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "hidden"],
    });
    // Never leave the hero hidden if the opening changes shape.
    fallback = setTimeout(() => {
      mo.disconnect();
      play();
    }, 30000);
    return () => {
      mo.disconnect();
      clearTimeout(fallback);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      id="home-hero"
      data-design-node="home-hero"
      className="home-hero"
      aria-labelledby="home-hero-title"
    >
      <div className="home-hero__backdrop" aria-hidden="true">
        <div className="home-hero__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
      </div>

      {/* Double-ruled frame, stepped at each corner, diamond keystones top and bottom. */}
      <div className="home-hero__frame" aria-hidden="true">
        <span className="home-hero__corner home-hero__corner--tl" />
        <span className="home-hero__corner home-hero__corner--tr" />
        <span className="home-hero__corner home-hero__corner--bl" />
        <span className="home-hero__corner home-hero__corner--br" />
        <span className="home-hero__keystone home-hero__keystone--top" />
        <span className="home-hero__keystone home-hero__keystone--bottom" />
      </div>

      <Pilaster side="left" />
      <Pilaster side="right" />

      <div className="home-hero__inner">
        <header className="home-hero__head">
          <Fan />
          <p className="home-hero__eyebrow">
            <span className="home-hero__rule home-hero__rule--left" aria-hidden="true" />
            <span className="home-hero__eyebrow-text">Imagine Infinity Studio</span>
            <span className="home-hero__rule home-hero__rule--right" aria-hidden="true" />
          </p>
          <h1 id="home-hero-title" className="home-hero__title">
            <span className="home-hero__line">The next version of your business</span>{" "}
            <span className="home-hero__line home-hero__line--gilt">starts here.</span>
          </h1>
        </header>

        <div className="home-hero__stage" aria-hidden="true">
          <Sunburst />
          <Orbit />
          <Globe className="home-hero__globe" />
        </div>

        <div className="home-hero__foot">
          <p className="home-hero__lede">
            We make brands impossible to ignore, digital experiences impossible to forget, and
            business processes smarter.
          </p>
          {/* "Marketing × Website & CRM × Optimisation × AI" — the separators are drawn by CSS
              (gold diamonds) so screen readers hear a plain list, not "times". */}
          <ul className="home-hero__pillars" aria-label="What we do">
            <li>Marketing</li>
            <li>Website &amp; CRM</li>
            <li>Optimisation</li>
            <li>AI</li>
          </ul>
          <div className="home-hero__actions">
            <a className="button home-hero__action home-hero__action--primary" href="services.html">
              <span className="home-hero__action-text">Explore What We Do</span>
              <Arrow />
            </a>
            <a className="button home-hero__action" href="work.html">
              <span className="home-hero__action-text">View Our Work</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
