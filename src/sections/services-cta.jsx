import { useEffect, useRef, useState } from "react";
import "./services-cta.css";
import { starPath } from "../lib/ornament.js";

// Services · Final CTA (visual-first redesign, content/decisions.md §1d: "same treatment as the
// home CTA — stepped doorway, rays drawing in").
// One stepped double-ruled frame; a half sunburst crowning the heading only; one large central
// visual. The visual draws the copy: a stepped Art Deco doorway on a two-step plinth, flanked by
// two mirrored colonnades of two fluted columns each (the four pillars). Through the doorway a
// path recedes to the solution — the logo's four-point star — and light from it rises behind
// the doorway as rays that draw outward into the sky: "we'll explore the right way to build it".
// It is an illustration, not a product: no data, no numbers.
// Copy: content/site-copy.md (Services page — Final CTA), word for word.

// Deterministic star field, generated for the left half and mirrored about the centre.
const STARS = (() => {
  let seed = 211;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 16 }, () => ({
    x: 3 + rand() * 42,
    y: 3 + rand() * 60,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.35,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

const PHONE_QUERY = "(max-width: 720px)";

function usePhone() {
  const get = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(PHONE_QUERY).matches : false);
  const [phone, setPhone] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return phone;
}

const n = (v) => +v.toFixed(2);

// Two compositions of the same doorway: 16:9-friendly for laptops, tall for phones.
// W0 / c: half-widths of the portal's sides and crown; T: crown top; dy: rise of each of the
// three setbacks; rise: plinth step height; plinth: half-widths of the two plinth steps;
// cols: centre offsets of the two columns per side; colW: column half-width; capTop: top of the
// capitals; orbit: radii of the ring around the crown; starR: the solution's star radius.
const LANDSCAPE = {
  w: 960, h: 540, W0: 150, c: 50, T: 136, dy: 26, rise: 12,
  plinth: [336, 312],
  cols: [206, 268], colW: 13, capTop: 236,
  orbit: [250, 34], starR: 13, rayLen: [760, 520],
};
const PORTRAIT = {
  w: 600, h: 780, W0: 118, c: 40, T: 190, dy: 30, rise: 14,
  plinth: [262, 242],
  cols: [156, 208], colW: 11, capTop: 352,
  orbit: [190, 30], starR: 14, rayLen: [700, 480],
};

// Half of a stepped portal outline (dir = −1 left, +1 right), from the crown's centre out and
// down to the base, so each half draws in from the centre.
function portalHalf(cx, dir, { W, c, T, dy, base }) {
  const x = (v) => n(cx + dir * v);
  const dx = (W - c) / 3;
  let d = `M ${n(cx)} ${n(T)} H ${x(c)}`;
  for (let i = 0; i < 3; i += 1) d += ` V ${n(T + dy * (i + 1))} H ${x(c + dx * (i + 1))}`;
  return `${d} V ${n(base)}`;
}

// The whole closed portal outline (its ink body, which hides the rays behind it).
function portalBody(cx, { W, c, T, dy, base }) {
  const dx = (W - c) / 3;
  const x = (v) => n(cx + v);
  return (
    `M ${x(-W)} ${n(base)} V ${n(T + 3 * dy)} H ${x(-(c + 2 * dx))} V ${n(T + 2 * dy)} H ${x(-(c + dx))} V ${n(T + dy)} H ${x(-c)} V ${n(T)} ` +
    `H ${x(c)} V ${n(T + dy)} H ${x(c + dx)} V ${n(T + 2 * dy)} H ${x(c + 2 * dx)} V ${n(T + 3 * dy)} H ${x(W)} V ${n(base)} Z`
  );
}

function geometry(s) {
  const cx = s.w / 2;
  const ground = s.h - 22;
  const P = ground - s.rise * 2; // portal base: the top of the plinth

  const outer = { W: s.W0, c: s.c, T: s.T, dy: s.dy, base: P };
  const inner = { W: s.W0 - 8, c: s.c - 8, T: s.T + 8, dy: s.dy, base: P };
  // Receding doorframes: each smaller and lower, the innermost is the doorway.
  const recede = [0.74, 0.52].map((k) => ({
    W: s.W0 * k,
    c: s.c * k,
    T: s.T + (P - s.T) * (1 - k) * 0.42,
    dy: s.dy * k,
    base: P,
  }));
  const door = recede[recede.length - 1];

  // The solution: a star inside the doorway, below its stepped head.
  const star = door.T + door.dy * 3 + s.starR + 22;

  // The path through the door: two edges converging on the star, treads closer together as they
  // recede (bottom → top).
  const pathTop = star + s.starR + 14;
  const pathW = door.W - 12;
  const half = (y) => (pathW * (y - pathTop)) / (P - pathTop);
  const treads = [0.62, 0.38, 0.2, 0.08].map((t) => pathTop + (P - pathTop) * t).map((y) => ({ y, hw: half(y) }));

  // Fluting on the portal's face, between its outline and the first receding frame.
  const flutes = [0.3, 0.55].map((t) => s.W0 - (s.W0 - recede[0].W) * t);
  const fluteTop = s.T + s.dy * 3 + 16;

  // Plinth: outline from the centre of the top step out and down, plus its ink body.
  const [p1, p2] = s.plinth;
  const plinthHalf = (dir) => {
    const x = (v) => n(cx + dir * v);
    return `M ${n(cx)} ${n(P)} H ${x(p2)} V ${n(P + s.rise)} H ${x(p1)} V ${n(ground)}`;
  };
  const plinthBody =
    `M ${n(cx - p1)} ${n(ground)} V ${n(P + s.rise)} H ${n(cx - p2)} V ${n(P)} ` +
    `H ${n(cx + p2)} V ${n(P + s.rise)} H ${n(cx + p1)} V ${n(ground)} Z`;

  // Columns: shaft, a stepped two-tier capital and a matching base, and a double-ruled lintel
  // joining each pair. Each column is described for the right side; the left mirrors it.
  const cw = s.colW;
  const cap1 = s.capTop + 8; // top of the lower capital tier
  const shaftTop = cap1 + 8;
  const baseTop = P - 10;
  const lintel = [s.cols[0] - cw - 14, s.cols[1] + cw + 14];

  // Rays rising behind the doorway from the star; ray i mirrors ray 18 − i (same parity).
  const rays = Array.from({ length: 19 }, (_, i) => {
    const a = ((180 + 9 * (i + 1)) * Math.PI) / 180;
    const r = i % 2 ? s.rayLen[1] : s.rayLen[0];
    return { i, x: n(cx + r * Math.cos(a)), y: n(star + r * Math.sin(a)) };
  });

  return {
    cx, ground, P, star, outer, inner, recede, door, pathTop, pathW, treads, flutes, fluteTop,
    plinthHalf, plinthBody, cw, cap1, shaftTop, baseTop, lintel, rays,
  };
}

function Column({ x, g, s }) {
  const { cw } = g;
  const body =
    `M ${n(x - cw - 6)} ${n(s.capTop)} H ${n(x + cw + 6)} V ${n(g.cap1)} H ${n(x + cw + 3)} V ${n(g.shaftTop)} H ${n(x + cw)} ` +
    `V ${n(g.baseTop)} H ${n(x + cw + 4)} V ${n(g.P)} H ${n(x - cw - 4)} V ${n(g.baseTop)} H ${n(x - cw)} V ${n(g.shaftTop)} ` +
    `H ${n(x - cw - 3)} V ${n(g.cap1)} H ${n(x - cw - 6)} Z`;
  return (
    <g>
      <path className="services-cta__body" d={body} />
      <path className="services-cta__draw" d={body} pathLength="1" />
      {[-0.4, 0, 0.4].map((f) => (
        <path
          key={f}
          className="services-cta__draw services-cta__fine services-cta__flute"
          d={`M ${n(x + f * cw)} ${n(g.baseTop - 4)} V ${n(g.shaftTop + 4)}`}
          pathLength="1"
        />
      ))}
    </g>
  );
}

function Visual({ phone }) {
  const s = phone ? PORTRAIT : LANDSCAPE;
  const g = geometry(s);
  const { cx } = g;
  const br = s.starR + 11; // target bracket offset around the solution
  const bl = 7;

  return (
    <svg className="services-cta__svg" viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      {/* light rising behind the doorway: rays drawn outward from the star, hidden by the
          portal's ink body so they appear to stream from behind it, and kept inside the
          visual's own sky (the heading's sunburst stays the section's only crown) */}
      <defs>
        <clipPath id={`services-cta-sky-${phone ? "p" : "l"}`}>
          <rect x="0" y="0" width={s.w} height={g.P} />
        </clipPath>
      </defs>
      <g className="services-cta__rays" clipPath={`url(#services-cta-sky-${phone ? "p" : "l"})`}>
        {g.rays.map((r) => (
          <line
            key={r.i}
            className={`services-cta__draw${r.i % 2 ? " services-cta__ray--short" : ""}`}
            style={{ "--i": Math.abs(r.i - 9) }}
            x1={cx}
            y1={n(g.star)}
            x2={r.x}
            y2={r.y}
            pathLength="1"
          />
        ))}
      </g>

      {/* a faint ring around the crown (orbita) */}
      <ellipse className="services-cta__orbit" cx={cx} cy={s.T + s.dy * 1.5} rx={s.orbit[0]} ry={s.orbit[1]} />

      {/* ground: a double rule */}
      <g className="services-cta__ground">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="services-cta__draw" d={`M ${cx} ${g.ground} H ${n(cx + dir * (cx - 14))}`} pathLength="1" />
            <path className="services-cta__draw services-cta__fine" d={`M ${cx} ${g.ground + 6} H ${n(cx + dir * (cx - 14))}`} pathLength="1" />
          </g>
        ))}
      </g>

      {/* plinth: two steps */}
      <g className="services-cta__plinth">
        <path className="services-cta__body" d={g.plinthBody} />
        {[-1, 1].map((dir) => (
          <path key={dir} className="services-cta__draw" d={g.plinthHalf(dir)} pathLength="1" />
        ))}
        <path
          className="services-cta__draw services-cta__fine"
          d={`M ${n(cx - s.plinth[1])} ${n(g.P + s.rise)} H ${n(cx + s.plinth[1])}`}
          pathLength="1"
        />
      </g>

      {/* colonnades: two fluted columns each side, joined by a double-ruled lintel */}
      <g className="services-cta__columns">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            {s.cols.map((c) => (
              <Column key={c} x={cx + dir * c} g={g} s={s} />
            ))}
            <path
              className="services-cta__draw"
              d={`M ${n(cx + dir * g.lintel[0])} ${n(s.capTop - 4)} H ${n(cx + dir * g.lintel[1])}`}
              pathLength="1"
            />
            <path
              className="services-cta__draw services-cta__fine"
              d={`M ${n(cx + dir * (g.lintel[0] + 6))} ${n(s.capTop - 10)} H ${n(cx + dir * (g.lintel[1] - 6))}`}
              pathLength="1"
            />
          </g>
        ))}
      </g>

      {/* the doorway: double-ruled stepped outline, fluting, receding doorframes */}
      <g className="services-cta__portal">
        <path className="services-cta__body" d={portalBody(cx, g.outer)} />
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="services-cta__draw" d={portalHalf(cx, dir, g.outer)} pathLength="1" />
            <path className="services-cta__draw services-cta__fine" d={portalHalf(cx, dir, g.inner)} pathLength="1" />
            {g.flutes.map((f) => (
              <path
                key={f}
                className="services-cta__draw services-cta__fine services-cta__flute"
                d={`M ${n(cx + dir * f)} ${n(g.P)} V ${n(g.fluteTop)}`}
                pathLength="1"
              />
            ))}
            {g.recede.map((r, i) => (
              <path
                key={i}
                className="services-cta__draw services-cta__recede"
                style={{ "--k": i }}
                d={portalHalf(cx, dir, r)}
                pathLength="1"
              />
            ))}
          </g>
        ))}
      </g>

      {/* the path through the door, receding to the solution */}
      <g className="services-cta__path">
        {[-1, 1].map((dir) => (
          <path
            key={dir}
            className="services-cta__draw services-cta__fine"
            d={`M ${n(cx + dir * g.pathW)} ${n(g.P)} L ${n(cx)} ${n(g.pathTop)}`}
            pathLength="1"
          />
        ))}
        {g.treads.map((t, i) => (
          <path
            key={i}
            className="services-cta__tread"
            style={{ "--i": i }}
            d={`M ${n(cx - t.hw)} ${n(t.y)} H ${n(cx + t.hw)}`}
          />
        ))}
      </g>

      {/* target brackets around the solution (orbita) */}
      <g className="services-cta__brackets">
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sy]) => (
          <path
            key={`${sx}${sy}`}
            d={`M ${n(cx + sx * br)} ${n(g.star + sy * (br - bl))} V ${n(g.star + sy * br)} H ${n(cx + sx * (br - bl))}`}
          />
        ))}
      </g>

      {/* the solution: the logo's four-point star */}
      <path className="services-cta__idea" d={starPath(cx, g.star, s.starR)} />
    </svg>
  );
}

// The heading's crown: a half sunburst (the only sunburst in the section, §1d).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15); // 0° … 180°
  return (
    <svg className="services-cta__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="services-cta__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="services-cta__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="services-cta__draw services-cta__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path d={starPath(100, 100, 8)} className="services-cta__sun-core" />
    </svg>
  );
}

function isAutomated() {
  try {
    return navigator.webdriver === true;
  } catch {
    return false;
  }
}

export default function ServicesCta() {
  const ref = useRef(null);
  const phone = usePhone();

  // Stately reveal once the section enters view; the tread loop runs only while it is on
  // screen. Content is visible by default: the hidden starting state applies only after JS arms
  // it (never under reduced motion or automated renderers, which must see the finished frame).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const still = isAutomated() || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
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
    <section ref={ref} id="services-cta" data-design-node="services-cta" className="services-cta" aria-labelledby="services-cta-title">
      <div className="services-cta__backdrop" aria-hidden="true">
        {STARS.map((p, i) => (
          <span
            key={i}
            style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
          />
        ))}
      </div>

      <div className="services-cta__frame" aria-hidden="true">
        <span className="services-cta__step services-cta__step--tl" />
        <span className="services-cta__step services-cta__step--tr" />
        <span className="services-cta__step services-cta__step--bl" />
        <span className="services-cta__step services-cta__step--br" />
        <span className="services-cta__keystone services-cta__keystone--top" />
        <span className="services-cta__keystone services-cta__keystone--bottom" />
      </div>

      <div className="services-cta__inner">
        <header className="services-cta__head">
          <Sunburst />
          <h2 id="services-cta-title" className="services-cta__title">
            Have a <span className="services-cta__key">challenge</span> in mind?
          </h2>
        </header>

        <figure
          className="services-cta__visual"
          aria-label="Illustration: a stepped Art Deco doorway between two pairs of columns, with a path leading through it to a star and light rising behind it"
        >
          <Visual phone={phone} />
        </figure>

        <div className="services-cta__foot">
          <p className="services-cta__lede">
            Tell us what you&rsquo;re trying to solve. We&rsquo;ll explore the right way to build it.
          </p>

          <div className="services-cta__actions">
            <span className="services-cta__flank services-cta__flank--left" aria-hidden="true" />
            <a className="button services-cta__action" href="contact.html">
              <span className="services-cta__action-text">Let&rsquo;s Talk</span>
              <svg
                className="services-cta__arrow"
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
            </a>
            <span className="services-cta__flank services-cta__flank--right" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
