import { useEffect, useRef } from "react";
import "./svc-marketing.css";
import { starPath } from "../lib/ornament.js";

// Services · 01 — Marketing. The uniform Art Deco pillar treatment (shared with svc-ai), mirrored
// about the vertical axis. Head: a fan crest, a tracked "01 · Marketing" label between double
// rules, the poster headline and a chevron rule over the lede. Centre: a wide stepped frame (the
// media placeholder: no footage yet) drawn as a film board — a stepped octagonal lens with an iris
// at the hub, stepped projection lines out to two mirrored film strips whose frames light in turn,
// all over a faint sunburst. Below: four ink plates with stepped crowns (the inner pair a tier
// taller), one per thing we do, then the closing line and a double-ruled action plate.
// Copy: content/site-copy.md (Service 01 — Marketing), unchanged.

const GROUPS = [
  {
    id: "strategy",
    title: "Strategy & Social Media",
    items: [
      "Social media strategy and management",
      "Content calendars and campaign planning",
      "Platform-specific content for Instagram, Facebook and LinkedIn",
      "Community management and brand communication",
    ],
  },
  {
    id: "production",
    title: "Film, Shoot & Production",
    items: [
      "Professional photography and videography",
      "Brand films, commercials and product shoots",
      "Reels, short-form video and long-form editing",
      "On-location and studio production",
    ],
  },
  {
    id: "design",
    title: "Design & Motion",
    items: [
      "Brand creatives and graphic design",
      "Campaign design and advertising assets",
      "Motion graphics, animation and visual effects",
      "Promotional videos and creative storytelling",
    ],
  },
  {
    id: "performance",
    title: "Performance & Influence",
    items: [
      "Paid social and performance marketing",
      "Influencer marketing and creator collaborations",
      "Campaign planning, targeting and optimisation",
      "Lead-generation campaigns and reporting",
    ],
  },
];

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 2207;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 16 }, () => ({
    x: 3 + rand() * 40,
    y: 3 + rand() * 94,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.14 + rand() * 0.32,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan crest: ribs under two arcs and a solid hub, standing on its base line.
function Fan({ className }) {
  const ribs = [18, 36, 54, 72, 90, 108, 126, 144, 162];
  return (
    <svg className={className} viewBox="0 0 120 62" focusable="false" aria-hidden="true">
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="svc-mkt__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// The film board (viewBox 1200 × 600, centre 600,300). Frames are listed for the left strip only
// and mirrored, so every projection line and pulse has its twin. `w` is the wake group: mirrored
// twins wake together, top pair → middle pair → bottom pair → crown/base.
const LEFT_FRAMES = [
  { x: 180, y: 120, path: "M 490 300 H 400 V 120 H 224", w: 1 },
  { x: 180, y: 300, path: "M 490 300 H 224", w: 2 },
  { x: 180, y: 480, path: "M 490 300 H 400 V 480 H 224", w: 3 },
];
const FRAMES = LEFT_FRAMES.flatMap((f) => [
  f,
  { ...f, x: 1200 - f.x, path: mirrorPath(f.path) },
]);

function mirrorPath(d) {
  // Mirror x for M/H commands; V keeps its y.
  return d.replace(/([MH]) (\d+)/g, (_, c, x) => `${c} ${1200 - Number(x)}`);
}

// Sprocket holes down both edges of each strip (left strip; the right one is its mirror).
const HOLES = Array.from({ length: 20 }, (_, i) => 52 + i * 25.5).flatMap((y) => [
  { x: 120, y },
  { x: 232, y },
  { x: 1200 - 120 - 8, y },
  { x: 1200 - 232 - 8, y },
]);

// A regular octagon (flat top) of radius r about the origin.
function octagon(r) {
  return (
    Array.from({ length: 8 }, (_, i) => {
      const a = ((22.5 + i * 45) * Math.PI) / 180;
      return `${i ? "L" : "M"} ${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    }).join(" ") + " Z"
  );
}

// A film frame: a double-ruled landscape plate with a diamond jewel that lights when it wakes.
function Frame({ x, y, w }) {
  return (
    <g className={`svc-mkt__node svc-mkt__node--w${w}`} transform={`translate(${x} ${y})`}>
      <rect x="-44" y="-34" width="88" height="68" className="svc-mkt__node-plate" />
      <rect x="-37" y="-27" width="74" height="54" className="svc-mkt__node-inner" />
      <path d={starPath(0, 0, 11.2)} className="svc-mkt__node-jewel" />
    </g>
  );
}

function FilmBoard() {
  // Sunburst rays from the lens, every 7.5°; long/short alternate so ray i mirrors ray i + 24.
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  // Iris blades: eight mirrored strokes from the aperture ring towards the core.
  const blades = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);
  return (
    <svg className="svc-mkt__board" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">
      <g className="svc-mkt__rays">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const r1 = i % 2 ? 420 : 760;
          return (
            <line
              key={deg}
              x1={(600 + 130 * Math.cos(a)).toFixed(2)}
              y1={(300 + 130 * Math.sin(a)).toFixed(2)}
              x2={(600 + r1 * Math.cos(a)).toFixed(2)}
              y2={(300 + r1 * Math.sin(a)).toFixed(2)}
              className={i % 2 ? "svc-mkt__ray--short" : undefined}
            />
          );
        })}
      </g>

      {/* Orbit with target brackets at its ends (orbita), around the lens. */}
      <ellipse cx="600" cy="300" rx="300" ry="96" className="svc-mkt__orbit" />
      <path d="M 288 290 v -12 h 12 M 288 310 v 12 h 12 M 912 290 v -12 h -12 M 912 310 v 12 h -12" className="svc-mkt__target" />

      {/* Crown and base: a vertical stepped line to a stepped cap above and a plinth below. */}
      <path d="M 600 190 V 150 M 600 410 V 450" className="svc-mkt__circuit" />
      <path d="M 560 150 H 640 M 572 138 H 628 M 584 126 H 616" className="svc-mkt__steps svc-mkt__node--w4" />
      <path d="M 560 450 H 640 M 572 462 H 628 M 584 474 H 616" className="svc-mkt__steps svc-mkt__node--w4" />

      {/* Two mirrored film strips with sprocket holes. */}
      <rect x="116" y="40" width="128" height="520" className="svc-mkt__strip" />
      <rect x="956" y="40" width="128" height="520" className="svc-mkt__strip" />
      <g className="svc-mkt__holes">
        {HOLES.map((h, i) => (
          <rect key={i} x={h.x} y={h.y.toFixed(1)} width="8" height="8" />
        ))}
      </g>

      {FRAMES.map((f, i) => (
        <path key={`c${i}`} d={f.path} className="svc-mkt__circuit" />
      ))}
      {FRAMES.map((f, i) => (
        <path key={`p${i}`} d={f.path} className={`svc-mkt__pulse svc-mkt__node--w${f.w}`} />
      ))}
      {FRAMES.map((f, i) => (
        <Frame key={`f${i}`} {...f} />
      ))}

      {/* The hub: a lens — stepped octagonal barrel, iris blades and a lit aperture. */}
      <g className="svc-mkt__hub" transform="translate(600 300)">
        <path d={octagon(110)} className="svc-mkt__hub-outer" />
        <path d={octagon(100)} className="svc-mkt__hub-outer" />
        <path d={octagon(72)} className="svc-mkt__hub-mid" />
        <g className="svc-mkt__iris">
          {blades.map((deg) => {
            const a = (deg * Math.PI) / 180;
            const b = ((deg + 50) * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={(66 * Math.cos(a)).toFixed(2)}
                y1={(66 * Math.sin(a)).toFixed(2)}
                x2={(30 * Math.cos(b)).toFixed(2)}
                y2={(30 * Math.sin(b)).toFixed(2)}
              />
            );
          })}
        </g>
        <path d={octagon(24)} className="svc-mkt__hub-core" />
      </g>
    </svg>
  );
}

const Arrow = () => (
  <svg
    className="svc-mkt__arrow"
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

export default function SvcMarketing() {
  const ref = useRef(null);

  // Stately reveal, block by block, as each scrolls in. Content is visible without JS; automated
  // renderers (navigator.webdriver) and reduced-motion visitors see everything at rest.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still =
      navigator.webdriver ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
    el.classList.add("svc-mkt--armed");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    el.querySelectorAll("[data-reveal]").forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="svc-marketing"
      data-design-node="svc-marketing"
      className="svc-mkt"
      aria-labelledby="svc-marketing-title"
    >
      <div className="svc-mkt__backdrop" aria-hidden="true">
        <div className="svc-mkt__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="svc-mkt__frame" aria-hidden="true">
        <span className="svc-mkt__corner svc-mkt__corner--tl" />
        <span className="svc-mkt__corner svc-mkt__corner--tr" />
        <span className="svc-mkt__corner svc-mkt__corner--bl" />
        <span className="svc-mkt__corner svc-mkt__corner--br" />
        <span className="svc-mkt__keystone svc-mkt__keystone--top" />
        <span className="svc-mkt__keystone svc-mkt__keystone--bottom" />
      </div>

      <div className="svc-mkt__inner">
        <header className="svc-mkt__head" data-reveal>
          <Fan className="svc-mkt__fan" />
          <p className="svc-mkt__eyebrow">
            <span className="svc-mkt__eyebrow-rule" aria-hidden="true" />
            <span className="svc-mkt__eyebrow-text">
              <span className="svc-mkt__index">01</span>
              <span aria-hidden="true" className="svc-mkt__dot">◆</span> Marketing
            </span>
            <span className="svc-mkt__eyebrow-rule" aria-hidden="true" />
          </p>
          <h2 id="svc-marketing-title" className="svc-mkt__title">
            <span className="svc-mkt__line">Make your brand</span>{" "}
            <span className="svc-mkt__line">impossible to ignore.</span>
          </h2>
          <span className="svc-mkt__chevrons" aria-hidden="true" />
          <p className="svc-mkt__lede">
            We combine strategy, creative production and digital distribution to help brands
            capture attention and turn it into opportunity.
          </p>
        </header>

        <div className="svc-mkt__media-wrap" data-reveal>
          <span className="svc-mkt__media-step" aria-hidden="true" />
          <figure
            className="svc-mkt__media media-placeholder"
            aria-label="Image coming soon: brand film and campaign footage from our shoots"
          >
            <FilmBoard />
            <figcaption className="svc-mkt__caption" aria-hidden="true">
              Brand film &amp; campaign footage · coming soon
            </figcaption>
          </figure>
        </div>

        <div className="svc-mkt__build">
          <h3 className="svc-mkt__subtitle" data-reveal>
            <span className="svc-mkt__subtitle-rule" aria-hidden="true" />
            <span className="svc-mkt__subtitle-text">What we do</span>
            <span className="svc-mkt__subtitle-rule" aria-hidden="true" />
          </h3>
          <ol className="svc-mkt__groups">
            {GROUPS.map((g, i) => {
              const centre = i === 1 || i === 2;
              return (
                <li
                  key={g.id}
                  className={`svc-mkt__group-item svc-mkt__group-item--${centre ? "centre" : "side"}`}
                  data-reveal
                >
                  <article className="svc-mkt__group" aria-labelledby={`svc-mkt-${g.id}`}>
                    <span className="svc-mkt__crown" aria-hidden="true">
                      <span className="svc-mkt__tier svc-mkt__tier--3" />
                      <span className="svc-mkt__tier svc-mkt__tier--2" />
                      <span className="svc-mkt__tier svc-mkt__tier--1" />
                    </span>
                    <span className="svc-mkt__group-index" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h4 id={`svc-mkt-${g.id}`} className="svc-mkt__group-title">
                      {g.title}
                    </h4>
                    <span className="svc-mkt__group-rule" aria-hidden="true" />
                    <ul className="svc-mkt__list">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="svc-mkt__close" data-reveal>
          <Fan className="svc-mkt__fan svc-mkt__fan--close" />
          <p className="svc-mkt__statement">
            More than content. A complete creative and marketing operation.
          </p>
          <a className="button svc-mkt__action" href="contact.html">
            <span className="svc-mkt__action-text">Discuss Your Marketing Goals</span>
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
