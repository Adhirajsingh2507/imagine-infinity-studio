import { useEffect, useRef, useState } from "react";
import "./difference.css";
import { infinityPath, starPath } from "../lib/ornament.js";

// Home · Section 4 — The Difference (visual-first redesign, content/decisions.md §1d).
// One stepped double-ruled frame; a sunburst crowning the heading only; one large central
// visual flanked symmetrically by the two paragraphs. The visual is Art Deco geometry that
// draws the copy literally: the three disciplines rise from their bases, meet "under one roof"
// (a stepped ziggurat roofline) and leave through its apex as a column of chevrons that pierces
// "the curve" (a double-ruled arc that small lights keep following) and moves beyond it.
// It is an illustration, not a chart: no data, no numbers. Copy: content/site-copy.md, unchanged.

const DISCIPLINES = [
  { id: "creative", label: ["Creative", "execution"] },
  { id: "engineering", label: ["Digital", "engineering"] },
  { id: "automation", label: ["Intelligent", "automation"] },
];

// Deterministic star field, generated for the left half and mirrored about the centre.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 18 }, () => ({
    x: 3 + rand() * 42,
    y: 3 + rand() * 92,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.35,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

const LANDSCAPE = { w: 720, h: 470 };
const PORTRAIT = { w: 600, h: 660 };
const PHONE_QUERY = "(max-width: 720px)";

function usePhone() {
  const get = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(PHONE_QUERY).matches : false);
  const [phone, setPhone] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return phone;
}

const n = (v) => +v.toFixed(2);

// All geometry is mirrored about x = w / 2. Nodes sit at 1/6, 3/6 and 5/6 of the width so the
// HTML labels below (three equal columns) line up with them exactly.
function geometry({ w, h }) {
  const cx = w / 2;
  const top = 26;
  const base = h - 22;
  const xs = [w / 6, cx, (5 * w) / 6];

  // Stepped ziggurat roof over the three bases: apex at the centre, three steps each side.
  const apex = base - 158;
  const steps = [base - 60, base - 94, base - 126];
  const sx = [w * 0.06, w * 0.19, w * 0.33, w * 0.42];
  const half = (dir) => {
    const x = (v) => n(cx + dir * (cx - v));
    return (
      `M ${n(cx)} ${n(apex)} L ${x(sx[3])} ${n(steps[2])} H ${x(sx[2])} V ${n(steps[1])} ` +
      `H ${x(sx[1])} V ${n(steps[0])} H ${x(sx[0])} V ${n(base + 6)}`
    );
  };
  const inner = (dir) => {
    const x = (v) => n(cx + dir * (cx - v));
    const d = 9;
    return (
      `M ${n(cx)} ${n(apex + d * 1.6)} L ${x(sx[3] + d * 0.6)} ${n(steps[2] + d)} H ${x(sx[2] + d)} V ${n(steps[1] + d)} ` +
      `H ${x(sx[1] + d)} V ${n(steps[0] + d)} H ${x(sx[0] + d)} V ${n(base + 6)}`
    );
  };

  const hub = base - 100;

  // "The curve": a double-ruled half-ellipse over the roof, apex on the centre line.
  const curveEnd = apex + 30;
  const curveApex = top + (apex - top) * (h > w ? 0.5 : 0.56);
  const ry = curveEnd - curveApex;
  const rx = cx - 12;
  const arc = (dir, inset) => {
    const r = rx - inset;
    const ryi = ry - inset;
    return `M ${n(cx)} ${n(curveApex + inset)} A ${n(r)} ${n(ryi)} 0 0 ${dir > 0 ? 1 : 0} ${n(cx + dir * r)} ${n(curveEnd)}`;
  };

  // Chevrons rising up the shaft beyond the curve, bottom first.
  const chevrons = [];
  const gap = 24;
  for (let y = curveApex - 24; y > top + 30; y -= gap) chevrons.unshift(y);
  chevrons.reverse(); // bottom → top

  // Faint orbit rings centred on the crossing point (orbita).
  const rings = [ry * 0.55, ry * 0.95];

  return { cx, top, base, xs, apex, hub, half, inner, curveApex, curveEnd, arc, chevrons, rings };
}

function Visual({ phone }) {
  const size = phone ? PORTRAIT : LANDSCAPE;
  const g = geometry(size);
  const { cx } = g;
  const br = 16; // target bracket offset
  const bl = 8; // target bracket arm

  return (
    <svg
      className="difference__svg"
      viewBox={`0 0 ${size.w} ${size.h}`}
      aria-hidden="true"
      focusable="false"
    >
      {/* faint orbit rings around the crossing */}
      <g className="difference__orbits">
        {g.rings.map((r) => (
          <circle key={r} cx={cx} cy={g.curveApex} r={n(r)} />
        ))}
      </g>

      {/* the curve: a double rule, drawn from the centre out */}
      <g className="difference__curve">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="difference__draw difference__draw--slow" d={g.arc(dir, 0)} pathLength="1" />
            <path className="difference__draw difference__draw--slow difference__curve-inner" d={g.arc(dir, 7)} pathLength="1" />
            {/* lights that follow the curve, mirrored, travelling in to the apex */}
            <path className="difference__follower" d={g.arc(dir, 3.5)} pathLength="1" />
          </g>
        ))}
      </g>

      {/* the roof: a stepped ziggurat over the three disciplines */}
      <g className="difference__roof">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="difference__draw" d={g.half(dir)} pathLength="1" />
            <path className="difference__draw difference__roof-inner" d={g.inner(dir)} pathLength="1" />
          </g>
        ))}
        <path className="difference__ground" d={`M ${n(g.xs[0] - 70)} ${n(g.base + 6)} H ${n(g.xs[2] + 70)}`} />
      </g>

      {/* three disciplines converge on one hub */}
      <g className="difference__paths">
        {g.xs.map((x, i) => (
          <path
            key={i}
            className="difference__draw"
            d={i === 1 ? `M ${n(x)} ${n(g.base - 8)} V ${n(g.hub + 8)}` : `M ${n(x)} ${n(g.base - 8)} V ${n(g.base - 30)} L ${n(cx)} ${n(g.hub + 6)}`}
            pathLength="1"
          />
        ))}
      </g>

      {/* the shaft: from the hub, through the apex, beyond the curve */}
      <path className="difference__draw difference__shaft" d={`M ${n(cx)} ${n(g.hub)} V ${n(g.top + 14)}`} pathLength="1" />

      <g className="difference__chevrons">
        {g.chevrons.map((y, i) => (
          <path
            key={y}
            className="difference__chevron"
            style={{ "--i": i }}
            d={`M ${n(cx - 17)} ${n(y + 11)} L ${n(cx)} ${n(y)} L ${n(cx + 17)} ${n(y + 11)}`}
          />
        ))}
      </g>

      {/* target brackets where the shaft breaks through the curve */}
      <g className="difference__brackets">
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sy]) => (
          <path
            key={`${sx}${sy}`}
            d={`M ${n(cx + sx * br)} ${n(g.curveApex + sy * (br - bl))} V ${n(g.curveApex + sy * br)} H ${n(cx + sx * (br - bl))}`}
          />
        ))}
      </g>

      {/* jewels: base nodes, hub and the star beyond */}
      <g className="difference__jewels">
        {g.xs.map((x, i) => (
          <rect key={i} x={n(x - 5)} y={n(g.base - 13)} width="10" height="10" transform={`rotate(45 ${n(x)} ${n(g.base - 8)})`} />
        ))}
        <path d={starPath(cx, g.hub, 9)} />
        <path className="difference__beyond" d={starPath(cx, g.top + 2, 13)} />
      </g>

    </svg>
  );
}

// The heading's crown: a half sunburst (the only sunburst in the section, §1d).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15); // 0° … 180°
  return (
    <svg className="difference__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="difference__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="difference__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const long = i % 2 === 0;
        const r2 = long ? 96 : 70;
        return (
          <line
            key={deg}
            className="difference__draw difference__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path d={starPath(100, 100, 8)} className="difference__sun-core" />
    </svg>
  );
}

function Divider() {
  return (
    <div className="difference__divider" aria-hidden="true">
      <span className="difference__rule difference__rule--left" />
      <svg className="difference__ribbon" viewBox="0 0 56 28" focusable="false">
        <path d={infinityPath(28, 14, 26, 9)} />
        <path d={starPath(28, 14, 9)} className="difference__ribbon-core" />
      </svg>
      <span className="difference__rule difference__rule--right" />
    </div>
  );
}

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
  const phone = usePhone();

  // Stately reveal once the section enters view; loops run only while it is on screen.
  // Content is visible by default: the hidden starting state applies only after JS arms it
  // (never under reduced motion or automated renderers, which must see the finished frame).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const still = isAutomated() || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.some((e) => e.isIntersecting);
        el.dataset.active = on ? "true" : "false";
        if (on) el.dataset.reveal = "done";
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="difference" data-design-node="difference" className="difference" aria-labelledby="difference-title">
      <div className="difference__backdrop" aria-hidden="true">
        {STARS.map((p, i) => (
          <span
            key={i}
            style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
          />
        ))}
      </div>

      <div className="difference__frame" aria-hidden="true">
        <Steps />
        <span className="difference__keystone difference__keystone--top" />
        <span className="difference__keystone difference__keystone--bottom" />
      </div>

      <div className="difference__inner">
        <header className="difference__head">
          <Sunburst />
          <h2 id="difference-title" className="difference__title">
            Not built to follow the <span className="difference__key">curve.</span>
          </h2>
          <Divider />
          <p className="difference__subtitle">Built to move beyond it.</p>
        </header>

        <div className="difference__stage">
          <p className="difference__text difference__text--left">
            We bring creative execution, digital engineering and intelligent automation together
            under one roof.
          </p>

          <figure className="difference__visual" aria-label="Illustration: the three disciplines under one roof, rising beyond the curve">

            <Visual phone={phone} />
            <ul className="difference__labels">
              {DISCIPLINES.map(({ id, label: [a, b] }) => (
                <li key={id} className="difference__label">
                  <span>{a}</span> <span>{b}</span>
                </li>
              ))}
            </ul>
          </figure>

          <p className="difference__text difference__text--right">
            No disconnected efforts. No unnecessary complexity. Just ideas and systems built around
            what your business needs next.
          </p>
        </div>
      </div>
    </section>
  );
}
