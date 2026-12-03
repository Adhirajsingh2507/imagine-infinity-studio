import { useCallback, useEffect, useRef, useState } from "react";
import "./selected-work.css";
import { starPath } from "../lib/ornament.js";

// Home · Section 3 — Selected work. Visual-first redesign (content/decisions.md §1d).
// One stepped, double-ruled frame for the section (the only frame); a half sunburst crowning the
// heading (the only sunburst); a cream headline with its key words in gold. The visual is a
// mirrored skyline of five project plates: the lead (Sajawat Jewellery) stands tallest in the
// centre, the inner pair one step lower, the outer pair lowest — a ziggurat about the vertical
// axis. Each plate is distinct (owner, §1d): its own Anton monogram, a small category motif and
// the aspect ratio of its future image, labelled "Image coming soon: …". Mirrored pairs share an
// aspect ratio so the skyline stays symmetrical.
// Phones: a horizontal swipe row (native scroll-snap) with visible previous/next controls.
// Copy: content/site-copy.md (Home · Section 3 and the Work page's project list), word for word.
// No invented results — images and case studies are not supplied yet.

const n = (v) => +v.toFixed(2);

// Category motifs: thin gold line, symmetrical, 48 × 48.
const MOTIFS = {
  // Jewellery: a faceted gem.
  gem: (
    <>
      <path d="M12 18 L19 9 H29 L36 18 L24 40 Z" />
      <path d="M12 18 H36 M19 9 L21 18 L24 40 M29 9 L27 18 L24 40" />
    </>
  ),
  // Brand storytelling & social: an open book.
  book: (
    <>
      <path d="M24 14 C18 10 11 10 6 12 V37 C11 35 18 35 24 39 C30 35 37 35 42 37 V12 C37 10 30 10 24 14 Z" />
      <path d="M24 14 V39 M11 18 H19 M11 23 H19 M29 18 H37 M29 23 H37" />
    </>
  ),
  // Visual content & presentation: stepped arches of an aura.
  arch: (
    <>
      <path d="M9 40 V25 A15 15 0 0 1 39 25 V40 M16 40 V27 A8 8 0 0 1 32 27 V40 M5 40 H43" />
      <path className="selected-work__jewel" d={starPath(24, 31, 4)} />
    </>
  ),
  // Websites: a browser window with code chevrons.
  window: (
    <>
      <path d="M6 11 H42 V37 H6 Z M6 17 H42" />
      <path d="M20 22 L15 27 L20 32 M28 22 L33 27 L28 32" />
    </>
  ),
  // AI & automation: agent nodes on a workflow.
  network: (
    <>
      <path d="M24 9 L9 29 L24 40 L39 29 Z M24 9 V40 M9 29 H39" />
      <path className="selected-work__jewel" d={`${starPath(24, 9, 4)} ${starPath(9, 29, 4)} ${starPath(39, 29, 4)} ${starPath(24, 40, 4)}`} />
    </>
  ),
};

// Copy order (01–05). `slot` places each plate in the mirrored skyline on wide screens:
// outer · inner · lead · inner · outer. Mirrored pairs share an aspect ratio.
const WORKS = [
  {
    id: "sajawat-jewellery",
    name: "Sajawat Jewellery",
    discipline: "Creative Campaigns & Digital Content",
    media: "Sajawat Jewellery campaign footage",
    monogram: "SJ",
    motif: "gem",
    ratio: "4 / 5",
    ratioLabel: "4:5",
    slot: "lead",
  },
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    media: "Nav Shristi brand photography and social content",
    monogram: "NS",
    motif: "book",
    ratio: "1 / 1",
    ratioLabel: "1:1",
    slot: "inner-l",
  },
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    media: "Ornate.Aura visual content",
    monogram: "OA",
    motif: "arch",
    ratio: "1 / 1",
    ratioLabel: "1:1",
    slot: "inner-r",
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    media: "website project previews",
    monogram: "WEB",
    motif: "window",
    ratio: "16 / 10",
    ratioLabel: "16:10",
    slot: "outer-l",
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    media: "AI agent and automation demonstrations",
    monogram: "AI",
    motif: "network",
    ratio: "16 / 10",
    ratioLabel: "16:10",
    slot: "outer-r",
  },
];

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="selected-work__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="selected-work__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="selected-work__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="selected-work__draw selected-work__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="selected-work__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule closing the heading, drawn out from the centre.
function ChevronRule() {
  return (
    <svg className="selected-work__rule" viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="selected-work__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="selected-work__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`} />
        </g>
      ))}
      <path className="selected-work__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to the centre.
function SteppedTop() {
  return (
    <svg className="selected-work__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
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

function Plate({ work, index }) {
  return (
    <article className="selected-work__plate" aria-labelledby={`selected-work-${work.id}`}>
      <SteppedTop />
      <figure
        className="selected-work__media media-placeholder"
        style={{ "--ratio": work.ratio }}
        aria-label={`Image coming soon: ${work.media}`}
      >
        <svg className="selected-work__motif" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          {MOTIFS[work.motif]}
        </svg>
        <span className="selected-work__monogram" aria-hidden="true">
          {work.monogram}
        </span>
        <figcaption className="selected-work__caption" aria-hidden="true">
          Image coming soon · {work.ratioLabel}
        </figcaption>
      </figure>
      <span className="selected-work__index" aria-hidden="true">
        {String(index).padStart(2, "0")}
      </span>
      <h3 id={`selected-work-${work.id}`} className="selected-work__name">
        <a className="selected-work__link" href="work.html#projects">
          {work.name}
        </a>
      </h3>
      <p className="selected-work__discipline">{work.discipline}</p>
    </article>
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

export default function SelectedWork() {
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

  const last = WORKS.length - 1;

  return (
    <section
      ref={ref}
      id="selected-work"
      data-design-node="selected-work"
      className="selected-work"
      aria-labelledby="selected-work-title"
    >
      <div className="selected-work__frame" aria-hidden="true">
        <span className="selected-work__step selected-work__step--tl" />
        <span className="selected-work__step selected-work__step--tr" />
        <span className="selected-work__step selected-work__step--bl" />
        <span className="selected-work__step selected-work__step--br" />
        <span className="selected-work__keystone selected-work__keystone--top" />
        <span className="selected-work__keystone selected-work__keystone--bottom" />
      </div>

      <div className="selected-work__inner">
        <header className="selected-work__head">
          <Sunburst />
          <p className="selected-work__eyebrow">Less talk. More creation.</p>
          <h2 id="selected-work-title" className="selected-work__title">
            We imagine it. We <span className="selected-work__key">make it happen.</span>
          </h2>
          <ChevronRule />
          <p className="selected-work__body">
            A selection of brands, campaigns and digital experiences brought to life by our studio.
          </p>
        </header>

        <div className="selected-work__stage">
          <ol ref={listRef} className="selected-work__list" aria-label="Selected projects">
            {WORKS.map((w, i) => (
              <li
                key={w.id}
                className={`selected-work__item selected-work__item--${w.slot}`}
                aria-current={current === i ? "true" : undefined}
              >
                <Plate work={w} index={i + 1} />
              </li>
            ))}
          </ol>

          <div className="selected-work__controls">
            <button
              type="button"
              className="selected-work__nav"
              onClick={() => go(Math.max(0, current - 1))}
              aria-label="Previous project"
              aria-disabled={current === 0 ? "true" : undefined}
            >
              <Arrow d="M10 3L5 8l5 5" />
            </button>
            <p className="selected-work__count" aria-live="polite">
              <span className="selected-work__count-now">{String(current + 1).padStart(2, "0")}</span>
              <span aria-hidden="true"> / </span>
              <span className="selected-work__sr"> of </span>
              {String(WORKS.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              className="selected-work__nav"
              onClick={() => go(Math.min(last, current + 1))}
              aria-label="Next project"
              aria-disabled={current === last ? "true" : undefined}
            >
              <Arrow d="M6 3l5 5-5 5" />
            </button>
          </div>
        </div>

        <div className="selected-work__foot">
          <span className="selected-work__foot-rule" aria-hidden="true" />
          <a className="selected-work__cta button" href="work.html">
            View All Projects
            <Arrow className="selected-work__arrow" d="M4.5 11.5L11 5M6 5h5v5" />
          </a>
          <span className="selected-work__foot-rule" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
