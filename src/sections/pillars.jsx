import { useCallback, useEffect, useRef, useState } from "react";
import "./pillars.css";
import { starPath } from "../lib/ornament.js";
import PillarScene from "../lib/pillar-scenes.js";

// Home · Section 2 — Four pillars. Visual-first redesign (content/decisions.md §1d).
// One stepped, double-ruled frame for the section (the only frame); a half sunburst crowning the
// heading (the only sunburst); a cream headline with its key word in gold. The visual is the
// colonnade of four plates, each carrying its animated pillar scene from the shared
// src/lib/pillar-scenes.js. One uniform treatment for all four (owner, §1): same plate, stepped
// top, scene frame and motion — they differ by number, title and copy only. The inner pair
// stands higher than the outer pair, so the row mirrors about the vertical axis.
// Phones: a horizontal swipe row (native scroll-snap) with visible previous/next controls.
// Copy: content/site-copy.md (Home · Section 2), word for word.
const PILLARS = [
  {
    id: "marketing",
    title: "Marketing",
    tagline: "Attention is earned.",
    body: "From scroll-stopping content to full-scale campaigns, we make brands matter.",
    cta: "Explore Marketing",
    href: "services.html#svc-marketing",
  },
  {
    id: "website-crm",
    title: "Website & CRM",
    tagline: "Not another template.",
    body: "Immersive websites and connected systems built to make an impression.",
    cta: "Explore Website & CRM",
    href: "services.html#svc-website-crm",
  },
  {
    id: "optimisation",
    title: "Optimisation",
    tagline: "Be the answer.",
    body: "Get discovered where your customers search, ask and make decisions.",
    cta: "Explore Optimisation",
    href: "services.html#svc-optimisation",
  },
  {
    id: "ai",
    title: "AI",
    tagline: "Make intelligence work.",
    body: "Custom AI agents that converse, qualify, assist and automate.",
    cta: "Explore AI",
    href: "services.html#svc-ai",
  },
];

const n = (v) => +v.toFixed(2);

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="pillars__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="pillars__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="pillars__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="pillars__draw pillars__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="pillars__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule closing the heading, drawn out from the centre.
function ChevronRule() {
  return (
    <svg className="pillars__rule" viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="pillars__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="pillars__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`} />
        </g>
      ))}
      <path className="pillars__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to a centre jewel.
function SteppedTop() {
  return (
    <svg className="pillars__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M 0 19 H 64 V 12 H 88 V 5 H 152 V 12 H 176 V 19 H 240" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Arrow({ className, d }) {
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

export default function Pillars() {
  const ref = useRef(null);
  const listRef = useRef(null);
  const [current, setCurrent] = useState(0);

  // Stately reveal, once. Content is visible by default: the hidden starting state applies only
  // after JS arms it (never under reduced motion or automated renderers).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || stillOnly()) return undefined;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phone swipe row: track the plate nearest the row's centre.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = list.scrollLeft + list.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(list.children).forEach((item, i) => {
        const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setCurrent(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      list.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const go = useCallback((i) => {
    const list = listRef.current;
    const item = list?.children[i];
    if (!item) return;
    const left = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTo({ left, behavior: stillOnly() ? "auto" : "smooth" });
  }, []);

  const last = PILLARS.length - 1;

  return (
    <section ref={ref} id="pillars" data-design-node="pillars" className="pillars" aria-labelledby="pillars-title">
      <div className="pillars__frame" aria-hidden="true">
        <span className="pillars__step pillars__step--tl" />
        <span className="pillars__step pillars__step--tr" />
        <span className="pillars__step pillars__step--bl" />
        <span className="pillars__step pillars__step--br" />
        <span className="pillars__keystone pillars__keystone--top" />
        <span className="pillars__keystone pillars__keystone--bottom" />
      </div>

      <div className="pillars__inner">
        <header className="pillars__head">
          <Sunburst />
          <p className="pillars__eyebrow">Four pillars. Infinite possibilities.</p>
          <h2 id="pillars-title" className="pillars__title">
            Everything your business needs to move <span className="pillars__key">forward.</span>
          </h2>
          <ChevronRule />
        </header>

        <div className="pillars__stage">
          <ol ref={listRef} className="pillars__list" aria-label="The four pillars">
            {PILLARS.map((p, i) => (
              <li
                key={p.id}
                className={`pillars__item pillars__item--${i === 0 || i === last ? "outer" : "inner"}`}
                aria-current={current === i ? "true" : undefined}
              >
                <article className="pillars__plate" aria-labelledby={`pillars-${p.id}`}>
                  <SteppedTop />
                  <span className="pillars__index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 id={`pillars-${p.id}`} className="pillars__name">
                    {p.title}
                  </h3>
                  <PillarScene pillar={p.id} className="pillars__scene" />
                  <p className="pillars__copy">
                    <strong className="pillars__tagline">{p.tagline}</strong> {p.body}
                  </p>
                  <a className="pillars__link" href={p.href}>
                    {p.cta}
                    <Arrow className="pillars__arrow" d="M4.5 11.5L11 5M6 5h5v5" />
                  </a>
                </article>
              </li>
            ))}
          </ol>

          <div className="pillars__controls">
            <button
              type="button"
              className="pillars__nav"
              onClick={() => go(Math.max(0, current - 1))}
              aria-label="Previous pillar"
              aria-disabled={current === 0 ? "true" : undefined}
            >
              <Arrow d="M10 3L5 8l5 5" />
            </button>
            <p className="pillars__count" aria-live="polite">
              <span className="pillars__count-now">{String(current + 1).padStart(2, "0")}</span>
              <span aria-hidden="true"> / </span>
              <span className="pillars__sr"> of </span>
              {String(PILLARS.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              className="pillars__nav"
              onClick={() => go(Math.min(last, current + 1))}
              aria-label="Next pillar"
              aria-disabled={current === last ? "true" : undefined}
            >
              <Arrow d="M6 3l5 5-5 5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
