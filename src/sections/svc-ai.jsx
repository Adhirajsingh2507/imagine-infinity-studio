import { useEffect, useRef } from "react";
import "./svc-ai.css";
import { starPath } from "../lib/ornament.js";
import PillarScene from "../lib/pillar-scenes.js";

// Services · 04 — AI. Visual-first redesign (content/decisions.md §1d, batch 2), in the one
// uniform layout shared by all four svc-* sections:
//   1. heading and intro centred at the top — a half sunburst crowns the heading (the section's
//      only sunburst); a cream headline with its key words in gold; a chevron double rule;
//   2. the AI pillar scene, large, as the centrepiece (shared src/lib/pillar-scenes.js — agent
//      nodes passing a message along a workflow; its own caption says it is an illustration);
//   3. the three deliverable plates in a mirrored row (the middle plate stands a step higher),
//      every list item visible, word for word;
//   4. the closing line and the CTA, then a small "next pillar" link (AI is the last pillar, so
//      it wraps round to Marketing).
// One stepped, double-ruled frame for the whole section (the only frame); plates are a stepped
// top rule and one fine rule, not framed boxes. Copy: content/site-copy.md (Service 04 — AI).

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

const n = (v) => +v.toFixed(2);

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="svc-ai__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="svc-ai__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="svc-ai__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="svc-ai__draw svc-ai__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="svc-ai__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule, drawn out from the centre.
function ChevronRule({ className = "" }) {
  return (
    <svg className={`svc-ai__rule ${className}`.trim()} viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="svc-ai__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="svc-ai__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`} />
        </g>
      ))}
      <path className="svc-ai__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to the centre.
function SteppedTop() {
  return (
    <svg className="svc-ai__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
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

export default function SvcAi() {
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
    <section ref={ref} id="svc-ai" data-design-node="svc-ai" className="svc-ai" aria-labelledby="svc-ai-title">
      <div className="svc-ai__frame" aria-hidden="true">
        <span className="svc-ai__step svc-ai__step--tl" />
        <span className="svc-ai__step svc-ai__step--tr" />
        <span className="svc-ai__step svc-ai__step--bl" />
        <span className="svc-ai__step svc-ai__step--br" />
        <span className="svc-ai__keystone svc-ai__keystone--top" />
        <span className="svc-ai__keystone svc-ai__keystone--bottom" />
      </div>

      <div className="svc-ai__inner">
        <header className="svc-ai__head" data-reveal>
          <Sunburst />
          <p className="svc-ai__eyebrow">
            <span className="svc-ai__index">04</span>
            <span className="svc-ai__dot" aria-hidden="true" />
            AI
          </p>
          <h2 id="svc-ai-title" className="svc-ai__title">
            Less repetitive work. <span className="svc-ai__key">More intelligent action.</span>
          </h2>
          <ChevronRule />
          <p className="svc-ai__lede">
            We build custom AI agents around the way your business operates — from answering
            customer queries to qualifying leads and automating workflows.
          </p>
        </header>

        <div className="svc-ai__stage" data-reveal>
          <PillarScene pillar="ai" className="svc-ai__scene" />
        </div>

        <div className="svc-ai__build">
          <h3 className="svc-ai__subtitle" data-reveal>
            What we build
          </h3>
          <ol className="svc-ai__plates" data-reveal>
            {GROUPS.map((g, i) => (
              <li key={g.id} className={`svc-ai__item svc-ai__item--${i === 1 ? "centre" : "side"}`}>
                <article className="svc-ai__plate" aria-labelledby={`svc-ai-${g.id}`}>
                  <SteppedTop />
                  <span className="svc-ai__plate-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-ai-${g.id}`} className="svc-ai__plate-title">
                    {g.title}
                  </h4>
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

        <footer className="svc-ai__close" data-reveal>
          <ChevronRule className="svc-ai__rule--close" />
          <p className="svc-ai__statement">
            Every business operates differently. We design the solution around your requirements,
            integrations, safeguards and desired outcome.
          </p>
          <a className="button svc-ai__action" href="contact.html">
            <span>Build Your AI Solution</span>
            <Arrow className="svc-ai__arrow" />
          </a>
          <a className="svc-ai__next" href="#svc-marketing">
            <span className="svc-ai__sr">Next pillar: </span>
            <span className="svc-ai__next-chevron" aria-hidden="true" />
            Marketing
            <span className="svc-ai__next-chevron" aria-hidden="true" />
          </a>
        </footer>
      </div>
    </section>
  );
}
