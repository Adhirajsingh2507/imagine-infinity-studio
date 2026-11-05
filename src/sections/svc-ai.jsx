import { useEffect, useRef } from "react";
import "./svc-ai.css";
import { starPath } from "../lib/ornament.js";

// Services · 04 — AI. Art Deco × orbita, mirrored about the vertical axis.
// Head: a fan crest, a tracked "04 · AI" label between double rules, the poster headline and a
// chevron rule over the lede. Centre: a wide stepped frame (the media placeholder: no demo footage
// yet) drawn as a switchboard of the agent: a double diamond hub inside an orbit, with stepped
// circuit lines running out to mirrored pairs of node plates that light up in turn, all over a
// faint sunburst. Below: three ink plates with stepped crowns (the middle one a tier taller), one
// for each thing we build, then the closing line and a double-ruled action plate.
// Copy: content/site-copy.md (Service 04 — AI), unchanged.

const GROUPS = [
  {
    id: "voice",
    title: "AI Voice Agents",
    items: [
      "Inbound customer support and enquiry handling",
      "Outbound lead qualification and follow-ups",
      "Appointment scheduling and reminders",
      "Custom conversational workflows",
      "CRM-connected calling systems",
    ],
  },
  {
    id: "chat",
    title: "AI Chatbots",
    items: [
      "Website and WhatsApp conversational assistants",
      "Product and service enquiries",
      "Lead capture and qualification",
      "Customer support and FAQs",
      "Business-specific knowledge assistants",
    ],
  },
  {
    id: "agents",
    title: "Custom AI Agents & Automation",
    items: [
      "Agents tailored to specific business requirements",
      "Workflow and task automation",
      "CRM and third-party integrations",
      "Internal knowledge and information retrieval",
      "Multi-step agent workflows and business tools",
    ],
  },
];

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 7411;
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="svc-ai__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// The agent switchboard (viewBox 1200 × 600, centre 600,300). Nodes are listed for the left
// half only and mirrored, so every circuit and every pulse has its twin. `w` is the wake group:
// mirrored twins wake together, top pair → middle pair → bottom pair → crown/base.
const LEFT_NODES = [
  { x: 190, y: 120, path: "M 516 300 H 420 V 120 H 214", w: 1 },
  { x: 130, y: 300, path: "M 516 300 H 154", w: 2 },
  { x: 190, y: 480, path: "M 516 300 H 420 V 480 H 214", w: 3 },
];
const NODES = LEFT_NODES.flatMap((n) => [
  n,
  { ...n, x: 1200 - n.x, path: mirrorPath(n.path) },
]);

function mirrorPath(d) {
  // Mirror x for M/H commands; V keeps its y.
  return d.replace(/([MH]) (\d+)/g, (_, c, x) => `${c} ${1200 - Number(x)}`);
}

// A node plate: a double-ruled square with a diamond jewel that lights when the node wakes.
function Node({ x, y, w }) {
  return (
    <g className={`svc-ai__node svc-ai__node--w${w}`} transform={`translate(${x} ${y})`}>
      <rect x="-24" y="-24" width="48" height="48" className="svc-ai__node-plate" />
      <rect x="-18" y="-18" width="36" height="36" className="svc-ai__node-inner" />
      <path d={starPath(0, 0, 11.2)} className="svc-ai__node-jewel" />
    </g>
  );
}

function Switchboard() {
  // Sunburst rays from the hub, every 7.5°; long/short alternate so ray i mirrors ray i + 24.
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  return (
    <svg className="svc-ai__board" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">
      <g className="svc-ai__rays">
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
              className={i % 2 ? "svc-ai__ray--short" : undefined}
            />
          );
        })}
      </g>

      {/* Orbit with target brackets at its ends (orbita), around the hub. */}
      <ellipse cx="600" cy="300" rx="300" ry="96" className="svc-ai__orbit" />
      <path d="M 288 290 v -12 h 12 M 288 310 v 12 h 12 M 912 290 v -12 h -12 M 912 310 v 12 h -12" className="svc-ai__target" />

      {/* Crown and base: a vertical stepped circuit to a fan above and a plinth below. */}
      <path d="M 600 216 V 150 M 600 384 V 450" className="svc-ai__circuit" />
      <path d="M 560 150 H 640 M 572 138 H 628 M 584 126 H 616" className="svc-ai__steps svc-ai__node--w4" />
      <path d="M 560 450 H 640 M 572 462 H 628 M 584 474 H 616" className="svc-ai__steps svc-ai__node--w4" />

      {NODES.map((n, i) => (
        <path key={`c${i}`} d={n.path} className="svc-ai__circuit" />
      ))}
      {NODES.map((n, i) => (
        <path key={`p${i}`} d={n.path} className={`svc-ai__pulse svc-ai__node--w${n.w}`} />
      ))}
      {NODES.map((n, i) => (
        <Node key={`n${i}`} {...n} />
      ))}

      {/* The hub: the agent — three nested diamonds with a lit core. */}
      <g className="svc-ai__hub" transform="translate(600 300)">
        <path d="M 0 -84 L 84 0 L 0 84 L -84 0 Z" className="svc-ai__hub-outer" />
        <path d="M 0 -74 L 74 0 L 0 74 L -74 0 Z" className="svc-ai__hub-outer" />
        <path d="M 0 -52 L 52 0 L 0 52 L -52 0 Z" className="svc-ai__hub-mid" />
        <path d={starPath(0, 0, 32.5)} className="svc-ai__hub-core" />
      </g>
    </svg>
  );
}

const Arrow = () => (
  <svg
    className="svc-ai__arrow"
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

export default function SvcAi() {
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
    el.classList.add("svc-ai--armed");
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
    <section ref={ref} id="svc-ai" data-design-node="svc-ai" className="svc-ai" aria-labelledby="svc-ai-title">
      <div className="svc-ai__backdrop" aria-hidden="true">
        <div className="svc-ai__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="svc-ai__frame" aria-hidden="true">
        <span className="svc-ai__corner svc-ai__corner--tl" />
        <span className="svc-ai__corner svc-ai__corner--tr" />
        <span className="svc-ai__corner svc-ai__corner--bl" />
        <span className="svc-ai__corner svc-ai__corner--br" />
        <span className="svc-ai__keystone svc-ai__keystone--top" />
        <span className="svc-ai__keystone svc-ai__keystone--bottom" />
      </div>

      <div className="svc-ai__inner">
        <header className="svc-ai__head" data-reveal>
          <Fan className="svc-ai__fan" />
          <p className="svc-ai__eyebrow">
            <span className="svc-ai__eyebrow-rule" aria-hidden="true" />
            <span className="svc-ai__eyebrow-text">
              <span className="svc-ai__index">04</span>
              <span aria-hidden="true" className="svc-ai__dot">◆</span> AI
            </span>
            <span className="svc-ai__eyebrow-rule" aria-hidden="true" />
          </p>
          <h2 id="svc-ai-title" className="svc-ai__title">
            <span className="svc-ai__line">Less repetitive work.</span>{" "}
            <span className="svc-ai__line">More intelligent action.</span>
          </h2>
          <span className="svc-ai__chevrons" aria-hidden="true" />
          <p className="svc-ai__lede">
            We build custom AI agents around the way your business operates — from answering
            customer queries to qualifying leads and automating workflows.
          </p>
        </header>

        <div className="svc-ai__media-wrap" data-reveal>
          <span className="svc-ai__media-step" aria-hidden="true" />
          <figure
            className="svc-ai__media media-placeholder"
            aria-label="Image coming soon: an AI agent demo and its connected workflows"
          >
            <Switchboard />
            <figcaption className="svc-ai__caption" aria-hidden="true">
              AI agent &amp; workflow demo · coming soon
            </figcaption>
          </figure>
        </div>

        <div className="svc-ai__build">
          <h3 className="svc-ai__subtitle" data-reveal>
            <span className="svc-ai__subtitle-rule" aria-hidden="true" />
            <span className="svc-ai__subtitle-text">What we build</span>
            <span className="svc-ai__subtitle-rule" aria-hidden="true" />
          </h3>
          <ol className="svc-ai__groups">
            {GROUPS.map((g, i) => (
              <li key={g.id} className={`svc-ai__group-item svc-ai__group-item--${i === 1 ? "centre" : "side"}`} data-reveal>
                <article className="svc-ai__group" aria-labelledby={`svc-ai-${g.id}`}>
                  <span className="svc-ai__crown" aria-hidden="true">
                    {i === 1 && <span className="svc-ai__tier svc-ai__tier--3" />}
                    <span className="svc-ai__tier svc-ai__tier--2" />
                    <span className="svc-ai__tier svc-ai__tier--1" />
                  </span>
                  <span className="svc-ai__group-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-ai-${g.id}`} className="svc-ai__group-title">
                    {g.title}
                  </h4>
                  <span className="svc-ai__group-rule" aria-hidden="true" />
                  <ul className="svc-ai__list">
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <div className="svc-ai__close" data-reveal>
          <Fan className="svc-ai__fan svc-ai__fan--close" />
          <p className="svc-ai__statement">
            Every business operates differently. We design the solution around your requirements,
            integrations, safeguards and desired outcome.
          </p>
          <a className="button svc-ai__action" href="contact.html">
            <span className="svc-ai__action-text">Build Your AI Solution</span>
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
