import { useEffect, useRef } from "react";
import "./svc-website-crm.css";
import { starPath } from "../lib/ornament.js";
import PillarScene from "../lib/pillar-scenes.js";

// Services · 02 — Website & CRM. Visual-first redesign (content/decisions.md §1d, batch 2), in the
// one uniform layout shared by all four svc-* sections:
//   1. heading and intro centred at the top — a half sunburst crowns the heading (the section's
//      only sunburst); a cream headline with its key words in gold; a chevron double rule;
//   2. the Website & CRM pillar scene, large, as the centrepiece (shared src/lib/pillar-scenes.js —
//      desktop, tablet and phone frames assemble, a CRM card moves along a pipeline; its own
//      caption says it is an illustration); it replaces the old static interface triptych;
//   3. the three deliverable plates in a mirrored row (the centre plate stands a step higher),
//      every list item visible, word for word;
//   4. the closing line and the CTA, then a small "next pillar" link (Optimisation).
// One stepped, double-ruled frame for the whole section (the only frame); plates are a stepped
// top rule and one fine rule, not framed boxes. Copy: content/site-copy.md (Service 02).

const GROUPS = [
  {
    id: "immersive",
    title: "Immersive Websites",
    items: [
      "3D and WebGL experiences",
      "Scroll-driven storytelling and interactive animations",
      "Premium brand and portfolio websites",
      "High-performance landing pages",
      "Custom UI/UX and responsive development",
    ],
  },
  {
    id: "platforms",
    title: "E-commerce & Digital Platforms",
    items: [
      "Custom e-commerce storefronts",
      "Product discovery and conversion-focused experiences",
      "Interactive product presentations",
      "Custom web applications and digital platforms",
    ],
  },
  {
    id: "crm",
    title: "CRM & Connected Systems",
    items: [
      "Custom CRM dashboards",
      "Lead capture and pipeline management",
      "WhatsApp and communication integrations",
      "Business workflows and reporting dashboards",
      "CRM integrations with marketing and AI tools",
    ],
  },
];
const n = (v) => +v.toFixed(2);

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="svc-web__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="svc-web__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="svc-web__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="svc-web__draw svc-web__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="svc-web__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule, drawn out from the centre.
function ChevronRule({ className = "" }) {
  return (
    <svg className={`svc-web__rule ${className}`.trim()} viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="svc-web__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="svc-web__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`} />
        </g>
      ))}
      <path className="svc-web__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to the centre.
function SteppedTop() {
  return (
    <svg className="svc-web__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M 0 19 H 64 V 12 H 88 V 5 H 152 V 12 H 176 V 19 H 240" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Arrow({ className }) {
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
      <path d="M4.5 11.5L11 5M6 5h5v5" />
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

export default function SvcWebsiteCrm() {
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
      id="svc-website-crm"
      data-design-node="svc-website-crm"
      className="svc-web"
      aria-labelledby="svc-website-crm-title"
    >
      <div className="svc-web__frame" aria-hidden="true">
        <span className="svc-web__step svc-web__step--tl" />
        <span className="svc-web__step svc-web__step--tr" />
        <span className="svc-web__step svc-web__step--bl" />
        <span className="svc-web__step svc-web__step--br" />
        <span className="svc-web__keystone svc-web__keystone--top" />
        <span className="svc-web__keystone svc-web__keystone--bottom" />
      </div>

      <div className="svc-web__inner">
        <header className="svc-web__head" data-reveal>
          <Sunburst />
          <p className="svc-web__eyebrow">
            <span className="svc-web__index">02</span>
            <span className="svc-web__dot" aria-hidden="true" />
            Website &amp; CRM
          </p>
          <h2 id="svc-website-crm-title" className="svc-web__title">
            The internet doesn&rsquo;t need{" "}
            <span className="svc-web__key">another boring website.</span>
          </h2>
          <ChevronRule />
          <p className="svc-web__lede">
            We build immersive digital experiences that combine striking design, motion, 3D and
            purposeful functionality.
          </p>
        </header>

        <div className="svc-web__stage" data-reveal>
          <PillarScene pillar="website-crm" className="svc-web__scene" />
        </div>

        <div className="svc-web__build">
          <h3 className="svc-web__subtitle" data-reveal>
            What we build
          </h3>
          <ol className="svc-web__plates" data-reveal>
            {GROUPS.map((g, i) => (
              <li key={g.id} className={`svc-web__item svc-web__item--${i === 1 ? "centre" : "side"}`}>
                <article className="svc-web__plate" aria-labelledby={`svc-web-${g.id}`}>
                  <SteppedTop />
                  <span className="svc-web__plate-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-web-${g.id}`} className="svc-web__plate-title">
                    {g.title}
                  </h4>
                  <ul className="svc-web__list">
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <footer className="svc-web__close" data-reveal>
          <ChevronRule className="svc-web__rule--close" />
          <p className="svc-web__statement">
            We don&rsquo;t build websites just to occupy a URL. We build digital experiences
            designed to make people stop, explore and act.
          </p>
          <a className="button svc-web__action" href="contact.html">
            <span>Build Something Different</span>
            <Arrow className="svc-web__arrow" />
          </a>
          <a className="svc-web__next" href="#svc-optimisation">
            <span className="svc-web__sr">Next pillar: </span>
            <span className="svc-web__next-chevron" aria-hidden="true" />
            Optimisation
            <span className="svc-web__next-chevron" aria-hidden="true" />
          </a>
        </footer>
      </div>
    </section>
  );
}
