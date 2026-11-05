import { useEffect, useRef } from "react";
import "./difference.css";
import { infinityPath, starPath } from "../lib/ornament.js";

// Home · Section 4 — The Difference. Art Deco × orbita, one full-frame mirrored composition.
// The "curve" is drawn literally: a great double-ruled arc low in the frame, with a column of
// chevrons crowning the headline — rising past it. Below the copy, the three disciplines the
// copy names stand as a stepped ziggurat of double-ruled tiles (the centre tile raised), all
// "under one roof": a stepped roofline spans the three. Copy: content/site-copy.md, unchanged.

const DISCIPLINES = [
  { id: "creative", label: "Creative execution", icon: CreativeIcon },
  { id: "engineering", label: "Digital engineering", icon: EngineeringIcon },
  { id: "automation", label: "Intelligent automation", icon: AutomationIcon },
];

// Deterministic star field, generated for the left half and mirrored about the centre.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 22 }, () => ({
    x: 3 + rand() * 42,
    y: 3 + rand() * 90,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.22 + rand() * 0.4,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Rays fanning up from the apex of the curve, symmetric about 90°.
const RAYS = Array.from({ length: 11 }, (_, i) => 40 + i * 10); // 40° … 140°

function Curve() {
  // Apex of the arc at (500, 360) in a 1000×600 box; rays rise from just above it.
  return (
    <svg className="difference__curve" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" focusable="false">
      <g className="difference__rays">
        {RAYS.map((deg) => {
          const a = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={500 + 40 * Math.cos(a)}
              y1={360 - 40 * Math.sin(a)}
              x2={500 + 340 * Math.cos(a)}
              y2={360 - 340 * Math.sin(a)}
            />
          );
        })}
      </g>
      <path d="M -120 640 A 900 900 0 0 1 1120 640" className="difference__arc-fine" />
      <path d="M -60 600 A 760 760 0 0 1 1060 600" className="difference__arc" />
      <path d="M -48 600 A 748 748 0 0 1 1048 600" className="difference__arc" />
    </svg>
  );
}

// Three stacked chevrons pointing up: the line that moves beyond the curve.
function Chevrons() {
  return (
    <svg className="difference__chevrons" viewBox="0 0 80 72" focusable="false">
      <path d="M8 30 L40 6 L72 30" />
      <path d="M8 48 L40 24 L72 48" />
      <path d="M8 66 L40 42 L72 66" className="difference__chevron-faint" />
      <path d="M40 0 L44 4 L40 8 L36 4 Z" className="difference__chevron-jewel" />
    </svg>
  );
}

function Divider() {
  return (
    <div className="difference__divider" aria-hidden="true">
      <span className="difference__rule difference__rule--left" />
      <svg className="difference__diamond" viewBox="0 0 56 28" focusable="false">
        <path d={infinityPath(28, 14, 26, 9)} />
        <path d={starPath(28, 14, 9)} className="difference__diamond-core" />
      </svg>
      <span className="difference__rule difference__rule--right" />
    </div>
  );
}

// Stepped corners for any double-ruled box (frame and tiles share the technique).
function Steps() {
  return (
    <>
      <span className="difference__step difference__step--tl" />
      <span className="difference__step difference__step--tr" />
      <span className="difference__step difference__step--bl" />
      <span className="difference__step difference__step--br" />
    </>
  );
}

function isAutomated() {
  try {
    return navigator.webdriver === true;
  } catch {
    return false;
  }
}

export default function Difference() {
  const ref = useRef(null);

  // Stately reveal once the section enters view. Content is visible by default; the hidden
  // starting state only applies after JS marks the section pending (never under reduced motion
  // or automated renderers, which must see the finished composition).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || isAutomated()) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="difference" data-design-node="difference" className="difference" aria-labelledby="difference-title">
      <div className="difference__backdrop" aria-hidden="true">
        <div className="difference__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <Curve />
      </div>

      <div className="difference__frame" aria-hidden="true">
        <Steps />
        <span className="difference__keystone difference__keystone--top" />
        <span className="difference__keystone difference__keystone--bottom" />
      </div>

      <div className="difference__inner">
        <div className="difference__crown" aria-hidden="true">
          <Chevrons />
        </div>

        <h2 id="difference-title" className="difference__title">
          <span className="difference__line">Not built to</span>{" "}
          <span className="difference__line">follow the curve.</span>
        </h2>

        <Divider />

        <p className="difference__subtitle">Built to move beyond it.</p>

        <div className="difference__body">
          <p className="difference__text difference__text--left">
            We bring creative execution, digital engineering and intelligent automation together
            under one roof.
          </p>
          <span className="difference__spine" aria-hidden="true" />
          <p className="difference__text difference__text--right">
            No disconnected efforts. No unnecessary complexity. Just ideas and systems built around
            what your business needs next.
          </p>
        </div>

        <div className="difference__roof">
          <svg className="difference__roofline" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 39 H120 V26 H220 V13 H260 L300 1 L340 13 H380 V26 H480 V39 H600" />
            <path d="M40 39 V33 H114 V20 H214 V7 H256" className="difference__roofline-inner" />
            <path d="M560 39 V33 H486 V20 H386 V7 H344" className="difference__roofline-inner" />
          </svg>
          <ul className="difference__tiles">
            {DISCIPLINES.map(({ id, label, icon: Icon }) => (
              <li key={id} className={`difference__tile difference__tile--${id}`}>
                <Steps />
                <Icon />
                <span className="difference__label">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* Thin gold line icons, each symmetrical about its vertical axis. Decorative. */
function Svg({ children }) {
  return (
    <svg
      className="difference__icon"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function CreativeIcon() {
  // A fan — the creative spark, opened.
  const ribs = [30, 60, 90, 120, 150];
  return (
    <Svg>
      <path d="M4 32 A16 16 0 0 1 36 32" />
      <path d="M9 32 A11 11 0 0 1 31 32" />
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return <line key={deg} x1={20 + 4 * Math.cos(a)} y1={32 - 4 * Math.sin(a)} x2={20 + 16 * Math.cos(a)} y2={32 - 16 * Math.sin(a)} />;
      })}
      <path d="M2 32 H38" />
      <path d="M17 36 H23" />
    </Svg>
  );
}

function EngineeringIcon() {
  // A stepped ziggurat — systems built in layers.
  return (
    <Svg>
      <path d="M4 34 H36 V28 H30 V22 H24 V14 H16 V22 H10 V28 H4 Z" />
      <path d="M20 4 V10" />
      <path d="M17 7 L20 4 L23 7" />
    </Svg>
  );
}

function AutomationIcon() {
  // Three linked nodes in a mirrored triangle — agents and workflows.
  return (
    <Svg>
      <path d="M20 5 L23 8 L20 11 L17 8 Z" />
      <path d="M8 28 L11 31 L8 34 L5 31 Z" />
      <path d="M32 28 L35 31 L32 34 L29 31 Z" />
      <path d="M18.5 10.5 L9.5 28.5 M21.5 10.5 L30.5 28.5 M11 31 H29" />
      <path d="M20 17 V24" />
    </Svg>
  );
}
