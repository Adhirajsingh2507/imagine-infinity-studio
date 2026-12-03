import { useEffect, useRef } from "react";
import Globe from "./globe.jsx";
import { infinityPath, starPath } from "../lib/ornament.js";
import "./home-hero.css";

// Home · Section 1 — Hero. "Home creates curiosity." Art Deco × orbita, mirrored about the
// vertical axis and filling the first screen (visual-first redesign, content/decisions.md §1d).
// One double-ruled frame with stepped corners and star keystones. A fan crowns the heading — the
// section's only crown. The headline is cream Anton with "starts here." in solid gold. The one
// large central visual is the ray-marched planet (bigger globe, owner-approved batch 1), ringed
// by a double gold halo that draws in from the top, a ring of four-point stars and the flat ∞
// orbit with target brackets. On laptops the lede and the four pillars flank the planet
// symmetrically; on phones everything stacks in a tall 9:16 column. Two equal, double-ruled
// actions close the composition. Chevron pilasters stand at either side on wide screens.
// Copy: content/site-copy.md (Home · Section 1 — Hero), word for word. Everything decorative is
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


const f2 = (v) => +v.toFixed(2);

// Fan crowning the heading (the section's only crown): ribs that draw out from the hub, under
// two arcs, with a solid keystone hub.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="home-hero__fan" viewBox="0 0 120 64" focusable="false" aria-hidden="true">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            className="home-hero__draw"
            pathLength="1"
            x1={f2(60 + 14 * Math.cos(a))}
            y1={f2(60 - 14 * Math.sin(a))}
            x2={f2(60 + 48 * Math.cos(a))}
            y2={f2(60 - 48 * Math.sin(a))}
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

// The planet's setting, in a 1000 × 1000 box centred on the planet: a double gold halo just
// outside the limb, each ring drawn as two mirrored half-arcs from the top so it draws in
// symmetrically, and a ring of eight four-point stars.
const HALOS = [
  { r: 214, cls: "home-hero__halo" },
  { r: 228, cls: "home-hero__halo home-hero__halo--outer" },
];
function Halo() {
  return (
    <svg className="home-hero__halos" viewBox="-500 -500 1000 1000" focusable="false" aria-hidden="true">
      {HALOS.flatMap(({ r, cls }) =>
        [0, 1].map((sweep) => (
          <path
            key={`${r}${sweep}`}
            className={`${cls} home-hero__draw`}
            pathLength="1"
            d={`M 0 ${-r} A ${r} ${r} 0 0 ${sweep} 0 ${r}`}
          />
        ))
      )}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return <path key={i} d={starPath(f2(240 * Math.cos(a)), f2(240 * Math.sin(a)), 7)} className="home-hero__stud" />;
      })}
    </svg>
  );
}

// The flat ∞ orbit (decisions §1b) with orbita target brackets at its tips.
function Orbit() {
  return (
    <svg className="home-hero__orbit" viewBox="-500 -110 1000 220" focusable="false" aria-hidden="true">
      <path d={infinityPath(0, 0, 470, 76)} className="home-hero__ribbon" />
      <path d="M -496 -14 v -10 h 10 M -496 14 v 10 h 10 M -444 -24 h 10 v 10 M -444 24 h 10 v -10" className="home-hero__target" />
      <path d="M 496 -14 v -10 h -10 M 496 14 v 10 h -10 M 444 -24 h -10 v 10 M 444 24 h -10 v -10" className="home-hero__target" />
    </svg>
  );
}

// Chevron pilaster: a double-ruled column with a stack of chevrons, mirrored per side.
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
    // Two frames so the armed (hidden) state is painted before the transition starts.
    const play = () => {
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => el.classList.add("home-hero--in"));
      });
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

      {/* The section's one frame: a double rule, stepped at each corner, star keystones. */}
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
            <span className="home-hero__line home-hero__line--key">starts here.</span>
          </h1>
        </header>

        <div className="home-hero__stage" aria-hidden="true">
          <div className="home-hero__orbit-wrap">
            <Orbit />
          </div>
          <Halo />
          <Globe className="home-hero__globe" />
        </div>

        {/* Flanks: left of the planet on laptops, below it on phones. */}
        <p className="home-hero__lede home-hero__flank home-hero__flank--left">
          We make brands impossible to ignore, digital experiences impossible to forget, and
          business processes smarter.
        </p>
        {/* "Marketing × Website & CRM × Optimisation × AI" — the separators are drawn by CSS
            (gold four-point stars) so screen readers hear a plain list, not "times". */}
        <ul className="home-hero__pillars home-hero__flank home-hero__flank--right" aria-label="What we do">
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
    </section>
  );
}
