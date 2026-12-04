import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./services-hero.css";
import { starPath } from "../lib/ornament.js";

// Services page hero — "Four pillars. One connected studio." Visual-first redesign
// (content/decisions.md §1d, batch 2).
// The central visual is the Earth film's own still (assets/film/2-earth-16x9.jpg on landscape,
// 2-earth-9x16.jpg on portrait — protected, shown untouched) behind a flat ink tint that keeps
// every line of text ≥ 4.5:1. Over it, mirrored about the vertical axis: a thin orbit with target
// brackets around the planet, the one stepped double-ruled frame, a sunburst crowning the
// headline (the section's only sunburst), the cream headline with its key words in gold, and an
// index of the four pillars on the floor of the frame.
// The hero also owns the pinned pillar bar: fixed under the nav while one of the four service
// sections is on screen, the current one marked (aria-current="true").
// Copy: content/site-copy.md (Services page — Hero), word for word. The image is decorative
// (alt=""); its credits are in the footer.

const PILLARS = [
  { n: "01", name: "Marketing", id: "svc-marketing" },
  { n: "02", name: "Website & CRM", id: "svc-website-crm" },
  { n: "03", name: "Optimisation", id: "svc-optimisation" },
  { n: "04", name: "AI", id: "svc-ai" },
];

const n = (v) => +v.toFixed(2);

function stillMode() {
  try {
    if (navigator.webdriver === true) return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}

// The headline's crown: a half sunburst over the four-point star, drawn from the centre out.
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15); // 0° … 180°
  return (
    <svg className="services-hero__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="services-hero__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="services-hero__draw services-hero__fine" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 68;
        return (
          <line
            key={deg}
            className={`services-hero__draw${i % 2 ? " services-hero__fine" : ""}`}
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="services-hero__sun-core" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// A thin orbit around the planet with four target brackets on its axes (orbita), drawn as two
// mirrored halves from the top centre.
function Orbit() {
  const rx = 480;
  const ry = 150;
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
    <svg className="services-hero__orbit" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
      <path className="services-hero__draw services-hero__ring" d={`M 0 ${-ry} A ${rx} ${ry} 0 0 0 0 ${ry}`} pathLength="1" />
      <path className="services-hero__draw services-hero__ring" d={`M 0 ${-ry} A ${rx} ${ry} 0 0 1 0 ${ry}`} pathLength="1" />
      <path className="services-hero__target" d={`${target(-rx, 0)} ${target(rx, 0)}`} />
    </svg>
  );
}

// The pinned pillar bar. Rendered into <body> so that, as a fixed element, it is not trapped in
// the hero's stacking context (later sections would otherwise paint over it).
function PillarBar() {
  const [current, setCurrent] = useState(null);
  const listRef = useRef(null);

  // The current pillar is the one crossing a thin line 35% down the viewport; outside the four
  // sections (the hero, the CTA) no section crosses it and the bar hides.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const els = PILLARS.map((p) => document.getElementById(p.id)).filter(Boolean);
    if (!els.length) return undefined;
    const on = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) on.add(e.target.id);
          else on.delete(e.target.id);
        }
        const hit = PILLARS.find((p) => on.has(p.id));
        setCurrent(hit ? hit.id : null);
      },
      { rootMargin: "-35% 0px -64% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Phones: keep the current pillar centred in the sideways-scrolling row (the row only, never
  // the page).
  useEffect(() => {
    const list = listRef.current;
    if (!list || !current || list.scrollWidth <= list.clientWidth + 1) return;
    const a = list.querySelector('[aria-current="true"]');
    if (!a) return;
    // Measured against the row itself: a.offsetLeft is relative to its positioned <li>.
    const left =
      list.scrollLeft + (a.getBoundingClientRect().left - list.getBoundingClientRect().left) - (list.clientWidth - a.offsetWidth) / 2;
    list.scrollTo({ left, behavior: stillMode() ? "auto" : "smooth" });
  }, [current]);

  return (
    <nav
      className={`services-bar${current ? " services-bar--shown" : ""}`}
      aria-label="Service pillars"
      data-current={current ?? ""}
    >
      <ul ref={listRef} className="services-bar__list">
        {PILLARS.map((p) => (
          <li key={p.id} className="services-bar__item">
            <a
              className="services-bar__link"
              href={`#${p.id}`}
              aria-current={current === p.id ? "true" : undefined}
            >
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ServicesHero() {
  const ref = useRef(null);
  const [host, setHost] = useState(null);

  useEffect(() => {
    setHost(document.body);
  }, []);

  // Stately entrance on load: the planet settles, ornament draws in from the centre, the copy
  // rises. Everything is at rest without JS; automated renderers and reduced-motion visitors see
  // the finished frame.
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
      id="services-hero"
      data-design-node="services-hero"
      className="services-hero"
      aria-labelledby="services-hero-title"
    >
      {/* the central visual: the Earth film's still, untouched, under a flat ink tint */}
      <div className="services-hero__media" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/film/2-earth-9x16.jpg" width="1080" height="1920" />
          <img
            className="services-hero__img"
            src="/assets/film/2-earth-16x9.jpg"
            alt=""
            width="1920"
            height="1080"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <span className="services-hero__tint" />
        <Orbit />
      </div>

      {/* the one frame: double rule, stepped corners, four-point-star keystones */}
      <div className="services-hero__frame" aria-hidden="true">
        <span className="services-hero__step services-hero__step--tl" />
        <span className="services-hero__step services-hero__step--tr" />
        <span className="services-hero__step services-hero__step--bl" />
        <span className="services-hero__step services-hero__step--br" />
        <span className="services-hero__keystone services-hero__keystone--top" />
        <span className="services-hero__keystone services-hero__keystone--bottom" />
      </div>

      <header className="services-hero__head">
        <Sunburst />

        <p className="services-hero__eyebrow">
          <span className="services-hero__rule services-hero__rule--left" aria-hidden="true" />
          <span className="services-hero__eyebrow-text">Services</span>
          <span className="services-hero__rule services-hero__rule--right" aria-hidden="true" />
        </p>

        <h1 id="services-hero-title" className="services-hero__title">
          <span className="services-hero__line">Four pillars.</span>{" "}
          <span className="services-hero__line services-hero__line--key">One connected studio.</span>
        </h1>

        <span className="services-hero__chevron" aria-hidden="true" />

        <p className="services-hero__statement">
          We don&rsquo;t just make things look better. We make businesses work better.
        </p>
        <p className="services-hero__lede">
          Explore the creative, digital and intelligent capabilities that help ambitious businesses
          stand out and move forward.
        </p>
      </header>

      <nav className="services-hero__index" aria-label="The four pillars">
        <ul>
          {PILLARS.map((p) => (
            <li key={p.id}>
              <a className="services-hero__pillar" href={`#${p.id}`}>
                <span className="services-hero__pillar-n">{p.n}</span>
                <span className="services-hero__pillar-name">{p.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {host ? createPortal(<PillarBar />, host) : null}
    </section>
  );
}
