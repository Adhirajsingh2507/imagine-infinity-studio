import { useEffect, useRef } from "react";
import "./svc-optimisation.css";
import { starPath } from "../lib/ornament.js";
import PillarScene from "../lib/pillar-scenes.js";

// Services · 03 — Optimisation. Visual-first redesign (content/decisions.md §1d, batch 2), in the
// one uniform layout shared by all four svc-* sections:
//   1. heading and intro centred at the top — a half sunburst crowns the heading (the section's
//      only sunburst); a cream headline with its key words in gold; a chevron double rule;
//   2. the Optimisation pillar scene, large, as the centrepiece (shared src/lib/pillar-scenes.js —
//      a search bar sends paths that connect a discovery network; its own caption says it is an
//      illustration); it replaces the old static discovery-network diagram;
//   3. the four deliverable plates in a mirrored row (the inner pair stands a step higher):
//      SEO, GEO, AEO and the technical groundwork, every word visible;
//   4. the objective, the required no-guarantee note and the CTA, then a small "next pillar"
//      link (AI).
// One stepped, double-ruled frame for the whole section (the only frame); plates are a stepped
// top rule and one fine rule, not framed boxes. Copy: content/site-copy.md (Service 03).

const GROUPS = [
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
  {
    id: "technical",
    title: "Technical & Content Optimisation",
    items: [
      "Website audits and technical fixes",
      "Search-intent and competitor research",
      "Content strategy and on-page optimisation",
      "Structured data and schema implementation",
      "Local SEO and business profile optimisation",
      "Performance, indexing and crawlability improvements",
    ],
  },
];
const n = (v) => +v.toFixed(2);

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="svc-opt__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="svc-opt__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="svc-opt__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="svc-opt__draw svc-opt__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="svc-opt__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule, drawn out from the centre.
function ChevronRule({ className = "" }) {
  return (
    <svg className={`svc-opt__rule ${className}`.trim()} viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="svc-opt__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="svc-opt__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`} />
        </g>
      ))}
      <path className="svc-opt__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to the centre.
function SteppedTop() {
  return (
    <svg className="svc-opt__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M 0 19 H 64 V 12 H 88 V 5 H 152 V 12 H 176 V 19 H 240" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Arrow({ className, d = "M4.5 11.5L11 5M6 5h5v5" }) {
  return (
    <svg
      className={className}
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
      <path d={d} />
    </svg>
  );
}

function stillOnly() {
  try {
    if (navigator.webdriver === true) return true;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function SvcOptimisation() {
  const ref = useRef(null);

  // Stately reveal, once per block as it scrolls in. Everything is visible by default: the hidden
  // starting state applies only after JS arms it (never under reduced motion or automation).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || stillOnly()) return undefined;
    const blocks = el.querySelectorAll("[data-reveal]");
    blocks.forEach((b) => {
      b.dataset.reveal = "pending";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.dataset.reveal = "done";
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    blocks.forEach((b) => io.observe(b));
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
      <div className="svc-opt__frame" aria-hidden="true">
        <span className="svc-opt__step svc-opt__step--tl" />
        <span className="svc-opt__step svc-opt__step--tr" />
        <span className="svc-opt__step svc-opt__step--bl" />
        <span className="svc-opt__step svc-opt__step--br" />
        <span className="svc-opt__keystone svc-opt__keystone--top" />
        <span className="svc-opt__keystone svc-opt__keystone--bottom" />
      </div>

      <div className="svc-opt__inner">
        <header className="svc-opt__head" data-reveal>
          <Sunburst />
          <p className="svc-opt__eyebrow">
            <span className="svc-opt__index">03</span>
            <span className="svc-opt__dot" aria-hidden="true" />
            Optimisation
          </p>
          <h2 id="svc-optimisation-title" className="svc-opt__title">
            Don&rsquo;t just exist online. <span className="svc-opt__key">Get discovered.</span>
          </h2>
          <ChevronRule />
          <p className="svc-opt__lede">
            Your customers are searching on Google, asking AI assistants and exploring new ways to
            find businesses. We help your brand become easier to discover, understand and
            recommend.
          </p>
        </header>

        <div className="svc-opt__stage" data-reveal>
          <PillarScene pillar="optimisation" className="svc-opt__scene" />
        </div>

        <div className="svc-opt__build">
          <h3 className="svc-opt__subtitle" data-reveal>
            How we optimise
          </h3>
          <ol className="svc-opt__plates" data-reveal>
            {GROUPS.map((g, i) => (
              <li key={g.id} className={`svc-opt__item svc-opt__item--${i === 1 || i === 2 ? "centre" : "side"}`}>
                <article className="svc-opt__plate" aria-labelledby={`svc-opt-${g.id}`}>
                  <SteppedTop />
                  <span className="svc-opt__plate-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-opt-${g.id}`} className="svc-opt__plate-title">
                    {g.short ? (
                      <>
                        <span className="svc-opt__acronym">{g.short}</span>
                        <span className="svc-opt__sr"> — </span>
                        <span className="svc-opt__method">{g.title}</span>
                      </>
                    ) : (
                      g.title
                    )}
                  </h4>
                  {g.body ? (
                    <p className="svc-opt__body">{g.body}</p>
                  ) : (
                    <ul className="svc-opt__list">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </div>

        <footer className="svc-opt__close" data-reveal>
          <ChevronRule className="svc-opt__rule--close" />
          <p className="svc-opt__statement">
            The objective: help the right people find your brand when they&rsquo;re looking for
            what you offer.
          </p>
          <p className="svc-opt__note">
            Visibility and recommendations depend on competition, relevance, platform behaviour
            and other factors; no ranking is guaranteed.
          </p>
          <a className="button svc-opt__action" href="contact.html">
            <span>Make Your Brand More Discoverable</span>
            <Arrow className="svc-opt__arrow" />
          </a>
          <a className="svc-opt__next" href="#svc-ai">
            <span className="svc-opt__sr">Next pillar: </span>
            <span className="svc-opt__next-chevron" aria-hidden="true" />
            AI
            <span className="svc-opt__next-chevron" aria-hidden="true" />
          </a>
        </footer>
      </div>
    </section>
  );
}
