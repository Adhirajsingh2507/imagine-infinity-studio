import { useEffect, useRef, useState } from "react";
import "./home-cta.css";
import { starPath } from "../lib/ornament.js";

// Home · Section 5 — Final CTA (visual-first redesign, content/decisions.md §1d).
// One stepped double-ruled frame; a half sunburst crowning the heading only; one large central
// visual. The visual draws the copy literally: an idea (the logo's four-point star) projects
// construction lines down to the ground, and from them a stepped Art Deco portal is built —
// "something real" — with receding doorframes, flanking setback wings, and three stairs up to
// the threshold where the single action sits. A column of chevrons climbs the doorway toward the
// idea: the next big move. It is an illustration, not a product: no data, no numbers.
// Copy: content/site-copy.md (Home · Section 5 — Final CTA), word for word.

// Deterministic star field, generated for the left half and mirrored about the centre.
const STARS = (() => {
  let seed = 97;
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

// Two compositions of the same portal: 16:9-friendly for laptops, tall for phones.
// W0 / c: half-widths of the portal's sides and crown; T: crown height; dy: rise of each of the
// three setbacks; stairs: half-widths of the three stairs (bottom → top); wings: setback
// corners of each flanking wing, [half-width, height above the portal base].
const LANDSCAPE = {
  w: 960, h: 540, W0: 150, c: 52, T: 118, dy: 26, rise: 14,
  stairs: [232, 202, 172],
  wings: [[150, 150], [232, 110], [312, 70], [392, 0]],
  orbit: [92, 20], starR: 17, starGap: 52,
};
const PORTRAIT = {
  w: 600, h: 780, W0: 128, c: 42, T: 196, dy: 30, rise: 16,
  stairs: [206, 176, 146],
  wings: [[128, 176], [182, 124], [236, 72], [282, 0]],
  orbit: [96, 22], starR: 18, starGap: 62,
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

// The whole closed portal outline (its ink body, which hides the construction lines behind it).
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
  const P = ground - s.rise * 3; // portal base: the top stair
  const star = s.T - s.starGap;

  const outer = { W: s.W0, c: s.c, T: s.T, dy: s.dy, base: P };
  const inner = { W: s.W0 - 8, c: s.c - 8, T: s.T + 8, dy: s.dy, base: P };
  // Receding doorframes: each smaller and lower, the innermost is the doorway.
  const recede = [0.76, 0.56, 0.38].map((k) => ({
    W: s.W0 * k,
    c: s.c * k,
    T: s.T + (P - s.T) * (1 - k) * 0.42,
    dy: s.dy * k,
    base: P,
  }));
  const door = recede[recede.length - 1];

  // Stairs: outline from the centre of the top tread out and down, plus the tread lines.
  const stairHalf = (dir) => {
    const x = (v) => n(cx + dir * v);
    const [a, b, c] = s.stairs;
    return `M ${n(cx)} ${n(P)} H ${x(c)} V ${n(P + s.rise)} H ${x(b)} V ${n(P + 2 * s.rise)} H ${x(a)} V ${n(ground)}`;
  };

  // Flanking wings: setbacks stepping down from the portal's sides to the ground. `off` insets
  // the line for the double rule; `closed` returns the wing's ink body.
  const wingHalf = (dir, off, closed = false) => {
    const x = (v) => n(cx + dir * v);
    const [first, ...rest] = s.wings;
    let d = `M ${x(first[0])} ${n(P - first[1] + off)}`;
    rest.forEach(([wx, wy]) => {
      d += ` H ${x(wx - off)} V ${n(wy === 0 ? ground : P - wy + off)}`; // last wing stands on the ground
    });
    return closed ? `${d} H ${x(first[0])} Z` : d;
  };

  const stairBody = (() => {
    const [a, b, c] = s.stairs;
    return (
      `M ${n(cx - a)} ${n(ground)} V ${n(P + 2 * s.rise)} H ${n(cx - b)} V ${n(P + s.rise)} H ${n(cx - c)} V ${n(P)} ` +
      `H ${n(cx + c)} V ${n(P + s.rise)} H ${n(cx + b)} V ${n(P + 2 * s.rise)} H ${n(cx + a)} V ${n(ground)} Z`
    );
  })();

  // Fluting on the portal's face, between its outline and the first receding frame.
  const flutes = [0.3, 0.55].map((t) => s.W0 - (s.W0 - recede[0].W) * t);
  const fluteTop = s.T + s.dy * 3 + 16;

  // Chevrons climbing the doorway, bottom first.
  const chevrons = [];
  const doorTop = door.T + door.dy * 3 + 22;
  for (let y = P - 22; y > doorTop; y -= 26) chevrons.push(y);
  const chevW = Math.min(door.c, 26);

  // Construction lines: from the idea to the ground at the foot of each wing and stair.
  const rays = [s.wings[s.wings.length - 1][0], s.stairs[0]];

  return { cx, ground, P, star, outer, inner, recede, door, stairHalf, stairBody, wingHalf, flutes, fluteTop, chevrons, chevW, rays };
}

function Visual({ phone }) {
  const s = phone ? PORTRAIT : LANDSCAPE;
  const g = geometry(s);
  const { cx } = g;
  const br = s.starR + 12; // target bracket offset around the idea
  const bl = 8;

  return (
    <svg className="home-cta__svg" viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      {/* the idea's orbit */}
      <ellipse className="home-cta__orbit" cx={cx} cy={g.star} rx={s.orbit[0]} ry={s.orbit[1]} />

      {/* construction lines: the idea projected onto the ground */}
      <g className="home-cta__rays">
        {g.rays.flatMap((r) =>
          [-1, 1].map((dir) => (
            <line
              key={`${r}${dir}`}
              className="home-cta__draw"
              x1={cx}
              y1={n(g.star + s.starR)}
              x2={n(cx + dir * r)}
              y2={g.ground}
              pathLength="1"
            />
          ))
        )}
      </g>

      {/* ground: a double rule */}
      <g className="home-cta__ground">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="home-cta__draw" d={`M ${cx} ${g.ground} H ${n(cx + dir * (cx - 14))}`} pathLength="1" />
            <path className="home-cta__draw home-cta__fine" d={`M ${cx} ${g.ground + 6} H ${n(cx + dir * (cx - 14))}`} pathLength="1" />
          </g>
        ))}
      </g>

      {/* wings: stepped setbacks flanking the portal */}
      <g className="home-cta__wings">
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="home-cta__body" d={g.wingHalf(dir, 0, true)} />
            <path className="home-cta__draw" d={g.wingHalf(dir, 0)} pathLength="1" />
            <path className="home-cta__draw home-cta__fine" d={g.wingHalf(dir, 7)} pathLength="1" />
          </g>
        ))}
      </g>

      {/* the portal: double-ruled stepped outline, fluting, receding doorframes */}
      <g className="home-cta__portal">
        <path className="home-cta__body" d={portalBody(cx, g.outer)} />
        {[-1, 1].map((dir) => (
          <g key={dir}>
            <path className="home-cta__draw" d={portalHalf(cx, dir, g.outer)} pathLength="1" />
            <path className="home-cta__draw home-cta__fine" d={portalHalf(cx, dir, g.inner)} pathLength="1" />
            {g.flutes.map((f) => (
              <path
                key={f}
                className="home-cta__draw home-cta__fine home-cta__flute"
                d={`M ${n(cx + dir * f)} ${n(g.P)} V ${n(g.fluteTop)}`}
                pathLength="1"
              />
            ))}
            {g.recede.map((r, i) => (
              <path
                key={i}
                className="home-cta__draw home-cta__recede"
                style={{ "--k": i }}
                d={portalHalf(cx, dir, r)}
                pathLength="1"
              />
            ))}
          </g>
        ))}
      </g>

      {/* stairs up to the threshold */}
      <g className="home-cta__stairs">
        <path className="home-cta__body" d={g.stairBody} />
        {[-1, 1].map((dir) => (
          <path key={dir} className="home-cta__draw" d={g.stairHalf(dir)} pathLength="1" />
        ))}
        {[1, 2].map((i) => (
          <path
            key={i}
            className="home-cta__draw home-cta__fine"
            d={`M ${n(cx - s.stairs[3 - i - 1])} ${n(g.P + s.rise * i)} H ${n(cx + s.stairs[3 - i - 1])}`}
            pathLength="1"
          />
        ))}
      </g>

      {/* chevrons climbing the doorway toward the idea */}
      <g className="home-cta__chevrons">
        {g.chevrons.map((y, i) => (
          <path
            key={y}
            className="home-cta__chevron"
            style={{ "--i": i }}
            d={`M ${n(cx - g.chevW)} ${n(y + g.chevW * 0.6)} L ${n(cx)} ${n(y)} L ${n(cx + g.chevW)} ${n(y + g.chevW * 0.6)}`}
          />
        ))}
      </g>

      {/* target brackets around the idea (orbita) */}
      <g className="home-cta__brackets">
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

      {/* the idea: the logo's four-point star */}
      <path className="home-cta__idea" d={starPath(cx, g.star, s.starR)} />
    </svg>
  );
}

// The heading's crown: a half sunburst (the only sunburst in the section, §1d).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15); // 0° … 180°
  return (
    <svg className="home-cta__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="home-cta__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="home-cta__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="home-cta__draw home-cta__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path d={starPath(100, 100, 8)} className="home-cta__sun-core" />
    </svg>
  );
}

function Steps() {
  return (
    <>
      <span className="home-cta__step home-cta__step--tl" />
      <span className="home-cta__step home-cta__step--tr" />
      <span className="home-cta__step home-cta__step--bl" />
      <span className="home-cta__step home-cta__step--br" />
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

export default function HomeCta() {
  const ref = useRef(null);
  const phone = usePhone();

  // Stately reveal once the section enters view; the chevron loop runs only while it is on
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
    <section ref={ref} id="home-cta" data-design-node="home-cta" className="home-cta" aria-labelledby="home-cta-title">
      <div className="home-cta__backdrop" aria-hidden="true">
        {STARS.map((p, i) => (
          <span
            key={i}
            style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
          />
        ))}
      </div>

      <div className="home-cta__frame" aria-hidden="true">
        <Steps />
        <span className="home-cta__keystone home-cta__keystone--top" />
        <span className="home-cta__keystone home-cta__keystone--bottom" />
      </div>

      <div className="home-cta__inner">
        <header className="home-cta__head">
          <Sunburst />
          <h2 id="home-cta-title" className="home-cta__title">
            Your next big move starts with an <span className="home-cta__key">idea.</span>
          </h2>
        </header>

        <figure className="home-cta__visual" aria-label="Illustration: an idea projected onto the ground and built into a stepped Art Deco portal, with stairs up to its door">
          <Visual phone={phone} />
        </figure>

        <div className="home-cta__foot">
          <p className="home-cta__lede">Let&rsquo;s turn it into something real.</p>

          <div className="home-cta__actions">
            <span className="home-cta__flank home-cta__flank--left" aria-hidden="true" />
            <a className="button home-cta__action" href="contact.html">
              <span className="home-cta__action-text">Start a Project</span>
              <svg
                className="home-cta__arrow"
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
            <span className="home-cta__flank home-cta__flank--right" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
