import { useEffect, useRef } from "react";
import "./svc-optimisation.css";

// Services · 03 — Optimisation. The uniform Art Deco pillar treatment (shared with svc-marketing
// and svc-ai), mirrored about the vertical axis: only number, copy, board and plates differ.
// Head: a fan crest, a tracked "03 · Optimisation" label between double rules, the poster
// headline and a chevron rule over the lede. Centre: a wide stepped frame (the media placeholder:
// no imagery yet) drawn as a network of discovery — a faint mirrored constellation, and mirrored
// pairs of search paths that run in as chevrons and converge on a target at the centre (the brand
// being found), lighting up in turn over a faint sunburst. Below: three crowned ink plates (SEO,
// GEO, AEO; the middle one a tier taller), a wide plate for the technical groundwork, then the
// objective, the required no-guarantee note and a double-ruled action plate.
// Copy: content/site-copy.md (Service 03 — Optimisation), unchanged.

const METHODS = [
  {
    id: "seo",
    short: "SEO",
    title: "Search Engine Optimisation",
    body:
      "Improve your visibility in organic search through technical SEO, keyword research, content, on-page optimisation and site structure.",
  },
  {
    id: "geo",
    short: "GEO",
    title: "Generative Engine Optimisation",
    body:
      "Strengthen your brand's visibility across generative AI experiences through useful content, clear brand information and credible digital references.",
  },
  {
    id: "aeo",
    short: "AEO",
    title: "Answer Engine Optimisation",
    body:
      "Structure content so search engines and answer engines can better understand your expertise and surface relevant answers.",
  },
];

const TECHNICAL = [
  "Website audits and technical fixes",
  "Search-intent and competitor research",
  "Content strategy and on-page optimisation",
  "Structured data and schema implementation",
  "Local SEO and business profile optimisation",
  "Performance, indexing and crawlability improvements",
];

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 3307;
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="svc-opt__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// ---- The discovery network (viewBox 1200 × 600, centre 600,300) ----------------------------
// Everything is listed for the left half only and mirrored (x → 1200 − x).

const mx = (x) => 1200 - x;
const toD = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");

// Faint constellation: points and the links between them.
const DOTS = [
  [70, 70], [150, 200], [60, 380], [120, 540], [270, 40], [300, 170],
  [250, 420], [330, 560], [430, 90], [440, 500], [500, 200], [480, 410],
];
const LINKS = [
  [0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [1, 5], [2, 6], [3, 7], [6, 7],
  [4, 8], [5, 10], [8, 10], [7, 9], [6, 11], [9, 11],
];

// Search paths: each starts at a query plate and converges on the target. Top and bottom run in
// on 45° diagonals that meet at (400, 300): together they draw a chevron pointing at the brand.
// `w` is the wake group: mirrored twins wake together, top → middle → bottom → the target.
const SEARCHES = [
  { x: 190, y: 90, pts: [[208, 108], [400, 300], [508, 300]], w: 1 },
  { x: 120, y: 300, pts: [[146, 300], [508, 300]], w: 2 },
  { x: 190, y: 510, pts: [[208, 492], [400, 300], [508, 300]], w: 3 },
];
const PATHS = SEARCHES.flatMap((s) => [
  { ...s, d: toD(s.pts) },
  { ...s, x: mx(s.x), d: toD(s.pts.map(([x, y]) => [mx(x), y])) },
]);

// A query plate: a double-ruled diamond with a jewel that lights when its search arrives.
function Query({ x, y, w }) {
  return (
    <g className={`svc-opt__node svc-opt__node--w${w}`} transform={`translate(${x} ${y})`}>
      <path d="M 0 -26 L 26 0 L 0 26 L -26 0 Z" className="svc-opt__node-plate" />
      <path d="M 0 -19 L 19 0 L 0 19 L -19 0 Z" className="svc-opt__node-inner" />
      <rect x="-5" y="-5" width="10" height="10" className="svc-opt__node-jewel" />
    </g>
  );
}

function Network() {
  // Sunburst rays from the target, every 7.5°; long/short alternate so ray i mirrors ray i + 24.
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  const dots = DOTS.flatMap(([x, y]) => [[x, y], [mx(x), y]]);
  const links = LINKS.flatMap(([a, b]) => [
    [DOTS[a], DOTS[b]],
    [[mx(DOTS[a][0]), DOTS[a][1]], [mx(DOTS[b][0]), DOTS[b][1]]],
  ]);
  return (
    <svg className="svc-opt__board" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">
      <g className="svc-opt__rays">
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
              className={i % 2 ? "svc-opt__ray--short" : undefined}
            />
          );
        })}
      </g>

      <g className="svc-opt__web">
        {links.map(([[x1, y1], [x2, y2]], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
        {dots.map(([x, y], i) => (
          <rect key={i} x={x - 3} y={y - 3} width="6" height="6" transform={`rotate(45 ${x} ${y})`} className="svc-opt__web-dot" />
        ))}
      </g>

      {/* Orbit with target brackets at its ends (orbita), around the target. */}
      <ellipse cx="600" cy="300" rx="300" ry="96" className="svc-opt__orbit" />
      <path d="M 288 290 v -12 h 12 M 288 310 v 12 h 12 M 912 290 v -12 h -12 M 912 310 v 12 h -12" className="svc-opt__target" />

      {/* Crown and base: stepped plinths above and below the target. */}
      <path d="M 600 208 V 150 M 600 392 V 450" className="svc-opt__circuit" />
      <path d="M 560 150 H 640 M 572 138 H 628 M 584 126 H 616" className="svc-opt__steps svc-opt__node--w4" />
      <path d="M 560 450 H 640 M 572 462 H 628 M 584 474 H 616" className="svc-opt__steps svc-opt__node--w4" />

      {PATHS.map((p, i) => (
        <path key={`c${i}`} d={p.d} className="svc-opt__circuit" />
      ))}
      {PATHS.map((p, i) => (
        <path key={`p${i}`} d={p.d} className={`svc-opt__pulse svc-opt__node--w${p.w}`} />
      ))}
      {PATHS.map((p, i) => (
        <Query key={`n${i}`} x={p.x} y={p.y} w={p.w} />
      ))}

      {/* The target: the brand being found — a double ring, corner brackets and a lit diamond. */}
      <g className="svc-opt__hub" transform="translate(600 300)">
        <circle r="92" className="svc-opt__hub-outer" />
        <circle r="84" className="svc-opt__hub-outer" />
        <circle r="56" className="svc-opt__hub-mid" />
        <path
          d="M -40 -26 V -40 H -26 M 26 -40 H 40 V -26 M 40 26 V 40 H 26 M -26 40 H -40 V 26"
          className="svc-opt__hub-brackets"
        />
        <path d="M 0 -22 L 22 0 L 0 22 L -22 0 Z" className="svc-opt__hub-core" />
      </g>
    </svg>
  );
}

const Arrow = () => (
  <svg
    className="svc-opt__arrow"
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

// The crown on a plate: stepped ink tiers carrying the double rule.
const Crown = ({ tall }) => (
  <span className="svc-opt__crown" aria-hidden="true">
    {tall && <span className="svc-opt__tier svc-opt__tier--3" />}
    <span className="svc-opt__tier svc-opt__tier--2" />
    <span className="svc-opt__tier svc-opt__tier--1" />
  </span>
);

export default function SvcOptimisation() {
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
    el.classList.add("svc-opt--armed");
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
      id="svc-optimisation"
      data-design-node="svc-optimisation"
      className="svc-opt"
      aria-labelledby="svc-optimisation-title"
    >
      <div className="svc-opt__backdrop" aria-hidden="true">
        <div className="svc-opt__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
      </div>

      {/* Double-ruled frame, stepped at each corner, diamond keystones top and bottom. */}
      <div className="svc-opt__frame" aria-hidden="true">
        <span className="svc-opt__corner svc-opt__corner--tl" />
        <span className="svc-opt__corner svc-opt__corner--tr" />
        <span className="svc-opt__corner svc-opt__corner--bl" />
        <span className="svc-opt__corner svc-opt__corner--br" />
        <span className="svc-opt__keystone svc-opt__keystone--top" />
        <span className="svc-opt__keystone svc-opt__keystone--bottom" />
      </div>

      <div className="svc-opt__inner">
        <header className="svc-opt__head" data-reveal>
          <Fan className="svc-opt__fan" />
          <p className="svc-opt__eyebrow">
            <span className="svc-opt__eyebrow-rule" aria-hidden="true" />
            <span className="svc-opt__eyebrow-text">
              <span className="svc-opt__index">03</span>
              <span aria-hidden="true" className="svc-opt__dot">◆</span> Optimisation
            </span>
            <span className="svc-opt__eyebrow-rule" aria-hidden="true" />
          </p>
          <h2 id="svc-optimisation-title" className="svc-opt__title">
            <span className="svc-opt__line">Don&rsquo;t just exist online.</span>{" "}
            <span className="svc-opt__line">Get discovered.</span>
          </h2>
          <span className="svc-opt__chevrons" aria-hidden="true" />
          <p className="svc-opt__lede">
            Your customers are searching on Google, asking AI assistants and exploring new ways to
            find businesses. We help your brand become easier to discover, understand and
            recommend.
          </p>
        </header>

        <div className="svc-opt__media-wrap" data-reveal>
          <span className="svc-opt__media-step" aria-hidden="true" />
          <figure
            className="svc-opt__media media-placeholder"
            aria-label="Image coming soon: a visualised network of search and AI discovery"
          >
            <Network />
            <figcaption className="svc-opt__caption" aria-hidden="true">
              Discovery network visual · coming soon
            </figcaption>
          </figure>
        </div>

        <div className="svc-opt__build">
          <h3 className="svc-opt__subtitle" data-reveal>
            <span className="svc-opt__subtitle-rule" aria-hidden="true" />
            <span className="svc-opt__subtitle-text">How we optimise</span>
            <span className="svc-opt__subtitle-rule" aria-hidden="true" />
          </h3>
          <ol className="svc-opt__groups">
            {METHODS.map((m, i) => (
              <li key={m.id} className={`svc-opt__group-item svc-opt__group-item--${i === 1 ? "centre" : "side"}`} data-reveal>
                <article className="svc-opt__group" aria-labelledby={`svc-opt-${m.id}`}>
                  <Crown tall={i === 1} />
                  <span className="svc-opt__group-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-opt-${m.id}`} className="svc-opt__group-title">
                    <span className="svc-opt__acronym">{m.short}</span>
                    <span className="svc-opt__sr"> — </span>
                    <span className="svc-opt__method-name">{m.title}</span>
                  </h4>
                  <span className="svc-opt__group-rule" aria-hidden="true" />
                  <p className="svc-opt__body">{m.body}</p>
                </article>
              </li>
            ))}
          </ol>

          <div className="svc-opt__group-item svc-opt__group-item--wide" data-reveal>
            <article className="svc-opt__group svc-opt__group--wide" aria-labelledby="svc-opt-technical">
              <Crown tall />
              <span className="svc-opt__group-index" aria-hidden="true">04</span>
              <h4 id="svc-opt-technical" className="svc-opt__group-title svc-opt__group-title--wide">
                Technical &amp; Content Optimisation
              </h4>
              <span className="svc-opt__group-rule" aria-hidden="true" />
              <ul className="svc-opt__list">
                {TECHNICAL.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>

        <div className="svc-opt__close" data-reveal>
          <Fan className="svc-opt__fan svc-opt__fan--close" />
          <p className="svc-opt__statement">
            The objective: help the right people find your brand when they&rsquo;re looking for
            what you offer.
          </p>
          <p className="svc-opt__note">
            Visibility and recommendations depend on competition, relevance, platform behaviour
            and other factors; no ranking is guaranteed.
          </p>
          <a className="button svc-opt__action" href="contact.html">
            <span className="svc-opt__action-text">Make Your Brand More Discoverable</span>
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
