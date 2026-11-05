import "./about-hero.css";
import { infinityPath, starPath } from "../lib/ornament.js";

// About page hero — Art Deco × orbita. One full-frame, strictly mirrored composition:
// a double-ruled frame with stepped corners, a fan crowning the headline, thin orbit rings,
// a sunburst rising from the bottom edge and a faint star field mirrored about the centre.
// Copy is from content/site-copy.md (About · Hero), unchanged.

// Deterministic star field: points are generated for the left half only and mirrored, so the
// composition stays symmetrical about the vertical axis. Positions are percentages, so the
// field fills both 16:9 and 9:16 frames without stretching.
const STARS = (() => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 26 }, () => ({
    x: 2 + rand() * 44,
    y: 2 + rand() * 94,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.25 + rand() * 0.45,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Sunburst: rays fanning out from the bottom centre, symmetric about 90°.
const RAYS = Array.from({ length: 17 }, (_, i) => 10 + i * 10); // 10° … 170°

function Sunburst() {
  const cx = 500;
  const cy = 500;
  return (
    <svg className="about-hero__sunburst" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMax meet" focusable="false">
      {RAYS.map((deg) => {
        const a = (deg * Math.PI) / 180;
        const r0 = 150;
        const r1 = 500;
        return (
          <line
            key={deg}
            x1={cx + r0 * Math.cos(a)}
            y1={cy - r0 * Math.sin(a)}
            x2={cx + r1 * Math.cos(a)}
            y2={cy - r1 * Math.sin(a)}
          />
        );
      })}
      <path d="M 370 500 A 130 130 0 0 1 630 500" />
      <path d="M 350 500 A 150 150 0 0 1 650 500" />
      <path d="M 250 500 A 250 250 0 0 1 750 500" className="about-hero__sunburst-fine" />
    </svg>
  );
}

// Small fan that crowns the headline — a half-disc of ribs under two arcs and a keystone.
function Fan() {
  const ribs = [18, 36, 54, 72, 90, 108, 126, 144, 162];
  return (
    <svg className="about-hero__fan" viewBox="0 0 120 64" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return <line key={deg} x1={60 + 12 * Math.cos(a)} y1={60 - 12 * Math.sin(a)} x2={60 + 50 * Math.cos(a)} y2={60 - 50 * Math.sin(a)} />;
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 48 60 A 12 12 0 0 1 72 60 Z" className="about-hero__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// Divider: double rules drawn out from a central diamond, with chevrons at each end.
function Divider({ className = "" }) {
  return (
    <div className={`about-hero__divider ${className}`}>
      <span className="about-hero__rule about-hero__rule--left" />
      <svg className="about-hero__diamond" viewBox="0 0 56 28" focusable="false">
        <path d={infinityPath(28, 14, 26, 9)} />
        <path d={starPath(28, 14, 9)} className="about-hero__diamond-core" />
      </svg>
      <span className="about-hero__rule about-hero__rule--right" />
    </div>
  );
}

export default function AboutHero() {
  return (
    <section id="about-hero" data-design-node="about-hero" className="about-hero" aria-labelledby="about-hero-title">
      <div className="about-hero__backdrop" aria-hidden="true">
        <div className="about-hero__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="about-hero__orbits" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse cx="0" cy="0" rx="480" ry="150" />
          <ellipse cx="0" cy="0" rx="380" ry="380" className="about-hero__orbit-faint" />
          <g className="about-hero__orbit-spin">
            <circle cx="0" cy="0" r="455" className="about-hero__orbit-ticks" />
          </g>
        </svg>
        <Sunburst />
      </div>

      {/* Double-ruled frame, stepped at the corners, chevron keystones top and bottom. */}
      <div className="about-hero__frame" aria-hidden="true">
        <span className="about-hero__corner about-hero__corner--tl" />
        <span className="about-hero__corner about-hero__corner--tr" />
        <span className="about-hero__corner about-hero__corner--bl" />
        <span className="about-hero__corner about-hero__corner--br" />
        <span className="about-hero__keystone about-hero__keystone--top" />
        <span className="about-hero__keystone about-hero__keystone--bottom" />
      </div>

      <div className="about-hero__inner">
        <div className="about-hero__crown" aria-hidden="true">
          <Fan />
        </div>

        <h1 id="about-hero-title" className="about-hero__title">
          <span className="about-hero__line">We think</span>{" "}
          <span className="about-hero__line">beyond the</span>{" "}
          <span className="about-hero__line">obvious.</span>
        </h1>

        <Divider />

        <p className="about-hero__subtitle">A studio for businesses that refuse to stand still.</p>

        <div className="about-hero__body">
          <p className="about-hero__text about-hero__text--left">
            Imagine Infinity Studio brings marketing, digital experiences, optimisation and AI
            together to help businesses adapt to a changing world.
          </p>
          <span className="about-hero__spine" aria-hidden="true" />
          <p className="about-hero__text about-hero__text--right">
            We believe the best work happens when creative thinking meets technical execution — and
            both are connected to a real business objective.
          </p>
        </div>
      </div>
    </section>
  );
}
