import { useEffect, useRef } from "react";
import "./philosophy.css";
import { starPath } from "../lib/ornament.js";

// About · Our philosophy. Visual-first redesign (content/decisions.md §1d, batch 3).
// Mirrored about the vertical axis inside the section's one stepped, double-ruled frame: a fan
// crowning the heading (the section's only sunburst), the cream headline with its key word in
// gold, then three uniform plates — Curiosity · Execution · Progress. Each plate is the same:
// a double rule across its top (a plate, not a framed box), a line emblem set on that rule,
// numeral, principle and copy. The emblems share one frame (a double diamond) and one stroke;
// only the glyph inside differs. Every outline is drawn as two mirrored halves that start on the
// axis, so on reveal the emblems draw in from the centre (stroke-dashoffset), all three together.
// On phones the plates stack, centred, and lose their borders (spacing and a single rule).
// Copy: content/site-copy.md (About · Our philosophy), word for word.

const PRINCIPLES = [
  {
    id: "curiosity",
    numeral: "I",
    lead: "Curiosity",
    over: "over convention.",
    body: "We question the standard approach and explore better possibilities.",
  },
  {
    id: "execution",
    numeral: "II",
    lead: "Execution",
    over: "over empty promises.",
    body: "Ideas matter. What we build and deliver matters more.",
  },
  {
    id: "progress",
    numeral: "III",
    lead: "Progress",
    over: "over complacency.",
    body: "We keep exploring new tools, technologies and ways to create value.",
  },
];

const n = (v) => +v.toFixed(2);

function stillMode() {
  try {
    if (navigator.webdriver === true) return true;
    if (!("IntersectionObserver" in window)) return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return true;
  }
}

// Mirror a left-half path (x → 120 − x) so each outline is drawn as two halves from the axis.
const mirror = (d) => d.replace(/([MLHVCQA])([^MLHVCQA]*)/g, (_, cmd, args) => {
  const nums = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
  const flip = (x) => n(120 - x);
  switch (cmd) {
    case "H": return `H${nums.map(flip).join(" ")}`;
    case "V": return `V${nums.join(" ")}`;
    case "A": {
      const [rx, ry, rot, large, sweep, x, y] = nums;
      return `A${rx} ${ry} ${rot} ${large} ${sweep ? 0 : 1} ${flip(x)} ${y}`;
    }
    default: {
      const out = [];
      for (let i = 0; i < nums.length; i += 2) out.push(`${flip(nums[i])} ${nums[i + 1]}`);
      return `${cmd}${out.join(" ")}`;
    }
  }
});

// The shared emblem frame (120 × 120, axis x = 60): a double diamond, left halves only.
const FRAME = [
  { d: "M60 4 L4 60 L60 116", cls: "philosophy__em-rule", i: 0 },
  { d: "M60 13 L13 60 L60 107", cls: "philosophy__em-rule philosophy__em-fine", i: 1 },
];

// One glyph per principle, left halves only; all symmetrical about the axis.
const GLYPHS = {
  // An eye: an almond lens and its iris — looking closer.
  curiosity: [
    "M60 45 C46 45 37 53 30 60 C37 67 46 75 60 75",
    "M60 50 A10 10 0 0 0 60 70",
  ],
  // A ziggurat with its doorway — something built.
  execution: [
    "M60 41 H52 V49 H44 V57 H36 V75 H60",
    "M60 61 H54 V75",
  ],
  // Three chevrons rising — moving forward.
  progress: [
    "M60 37 L43 54",
    "M60 50 L43 67",
    "M60 63 L43 80",
  ],
};

function Emblem({ id }) {
  return (
    <svg className="philosophy__emblem" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path className="philosophy__em-back" d="M60 4 L116 60 L60 116 L4 60 Z" />
      {FRAME.map(({ d, cls, i }) => (
        <g key={d} style={{ "--i": i }}>
          <path className={`philosophy__draw ${cls}`} d={d} pathLength="1" />
          <path className={`philosophy__draw ${cls}`} d={mirror(d)} pathLength="1" />
        </g>
      ))}
      {GLYPHS[id].map((d, k) => (
        <g key={d} style={{ "--i": k + 2 }}>
          <path className="philosophy__draw philosophy__em-glyph" d={d} pathLength="1" />
          <path className="philosophy__draw philosophy__em-glyph" d={mirror(d)} pathLength="1" />
        </g>
      ))}
      <path className="philosophy__em-star" d={starPath(60, 4, 5)} />
      <path className="philosophy__em-star" d={starPath(60, 116, 5)} />
    </svg>
  );
}

// The heading's crown: ribs under two arcs and a four-point-star hub, drawn from the centre.
function Fan() {
  const ribs = Array.from({ length: 11 }, (_, i) => 15 + i * 15); // 15° … 165°
  return (
    <svg className="philosophy__fan" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="philosophy__draw" d="M 8 100 A 92 92 0 0 1 192 100" pathLength="1" />
      <path className="philosophy__draw philosophy__fine" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="1" />
      <path className="philosophy__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      {ribs.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            className={`philosophy__draw${i % 2 ? " philosophy__fine" : ""}`}
            style={{ "--i": Math.abs(i - 5) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + 78 * Math.cos(a))}
            y2={n(100 - 78 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="philosophy__draw" d="M 0 101 H 200" pathLength="1" />
      <path className="philosophy__fan-core" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron-tipped double rule under the heading; the two halves mirror each other.
function Flank({ side }) {
  return <span className={`philosophy__flank philosophy__flank--${side}`} aria-hidden="true" />;
}

export default function Philosophy() {
  const ref = useRef(null);

  // Stately reveal once the section scrolls in. Content is at rest without JS; automated
  // renderers and reduced-motion visitors see the finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMode()) return undefined;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="philosophy"
      data-design-node="philosophy"
      className="philosophy"
      aria-labelledby="philosophy-title"
    >
      {/* The one frame: double rule, stepped corners, four-point-star keystones. */}
      <div className="philosophy__frame" aria-hidden="true">
        <span className="philosophy__corner philosophy__corner--tl" />
        <span className="philosophy__corner philosophy__corner--tr" />
        <span className="philosophy__corner philosophy__corner--bl" />
        <span className="philosophy__corner philosophy__corner--br" />
        <span className="philosophy__keystone philosophy__keystone--top" />
        <span className="philosophy__keystone philosophy__keystone--bottom" />
      </div>

      <div className="philosophy__inner">
        <header className="philosophy__head">
          <Fan />
          <h2 id="philosophy-title" className="philosophy__title">
            <span className="philosophy__word">Our</span>{" "}
            <span className="philosophy__word philosophy__word--key">philosophy</span>
          </h2>
          <p className="philosophy__rule" aria-hidden="true">
            <Flank side="left" />
            <span className="philosophy__rule-star" />
            <Flank side="right" />
          </p>
        </header>

        <ol className="philosophy__list">
          {PRINCIPLES.map(({ id, numeral, lead, over, body }) => (
            <li key={id} className={`philosophy__plate philosophy__plate--${id}`}>
              <Emblem id={id} />
              <span className="philosophy__numeral" aria-hidden="true">
                {numeral}
              </span>
              <h3 className="philosophy__principle">
                <span className="philosophy__lead">{lead}</span>{" "}
                <span className="philosophy__over">{over}</span>
              </h3>
              <p className="philosophy__body">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
