import { useEffect, useRef } from "react";
import "./home-cta.css";

// Home · Section 5 — Final CTA. Art Deco × orbita, mirrored about the vertical axis.
// The closing frame of the page is a sunrise: a gold sunburst fans up from behind a stepped
// ziggurat standing on the limb of a planet (the film's last stage lands on this same line),
// under a faint mirrored star field and a thin orbit. A double-ruled frame with stepped
// corners and keystones holds it; a fan crowns the headline and the single action sits in a
// stepped, double-ruled plate flanked by chevron rules.
// Copy: content/site-copy.md (Home · Section 5 — Final CTA), unchanged.

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 97;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 16 }, () => ({
    x: 3 + rand() * 42,
    y: 4 + rand() * 58,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.4,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Fan crowning the headline: ribs under two arcs and a solid keystone hub.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="home-cta__fan" viewBox="0 0 120 64" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 14 * Math.cos(a)).toFixed(2)}
            y1={(60 - 14 * Math.sin(a)).toFixed(2)}
            x2={(60 + 48 * Math.cos(a)).toFixed(2)}
            y2={(60 - 48 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="home-cta__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// The sunrise, drawn in a 1600 × 900 box anchored to the bottom centre of the section.
// Horizon (the planet's limb) peaks at y = 800; the sunburst radiates from the ziggurat's crown.
const CX = 800;
const HORIZON = 800;
const ORIGIN = 696;
// Ziggurat: five symmetric steps up to a flat crown, standing on the horizon (outer + inner rule).
const ZIGGURAT = "M 560 800 V 774 H 610 V 748 H 660 V 722 H 710 V 696 H 750 V 672 H 850 V 696 H 890 V 722 H 940 V 748 H 990 V 774 H 1040 V 800";
const ZIGGURAT_INNER = "M 572 800 V 786 H 622 V 760 H 672 V 734 H 722 V 708 H 762 V 684 H 838 V 708 H 878 V 734 H 928 V 760 H 978 V 786 H 1028 V 800";

function Sunrise() {
  // 23 rays across the upper half-plane (every 7.5°, horizontals omitted). Ray i mirrors ray
  // 22 − i, which has the same parity, so the long/short alternation is symmetric too.
  const rays = Array.from({ length: 23 }, (_, i) => 180 + 7.5 * (i + 1));
  const oy = ORIGIN;
  return (
    <svg
      className="home-cta__sunrise"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      focusable="false"
    >
      <defs>
        <linearGradient id="home-cta-planet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B5E51" stopOpacity="0.55" />
          <stop offset="0.08" stopColor="#0E1A24" />
          <stop offset="1" stopColor="#0A0F14" />
        </linearGradient>
        <radialGradient id="home-cta-dawn" cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#C9A227" stopOpacity="0.20" />
          <stop offset="0.45" stopColor="#0B5E51" stopOpacity="0.10" />
          <stop offset="1" stopColor="#0A0F14" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dawn glow above the horizon — light, not a flat gold field. */}
      <rect x="0" y="350" width="1600" height="450" fill="url(#home-cta-dawn)" />

      <g className="home-cta__burst">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const r0 = 120;
          const r1 = i % 2 ? 760 : 1100;
          return (
            <line
              key={i}
              x1={(CX + r0 * Math.cos(a)).toFixed(2)}
              y1={(oy + r0 * Math.sin(a)).toFixed(2)}
              x2={(CX + r1 * Math.cos(a)).toFixed(2)}
              y2={(oy + r1 * Math.sin(a)).toFixed(2)}
              className={i % 2 ? "home-cta__ray--short" : undefined}
            />
          );
        })}
        {/* Concentric half-rings of the sun behind the ziggurat. */}
        <path d={`M ${CX - 120} ${oy} A 120 120 0 0 1 ${CX + 120} ${oy}`} className="home-cta__sun" />
        <path d={`M ${CX - 104} ${oy} A 104 104 0 0 1 ${CX + 104} ${oy}`} className="home-cta__sun" />
      </g>

      {/* Planet: occludes the rays below the horizon; double gold rule along its limb. */}
      <circle cx={CX} cy={HORIZON + 1400} r="1400" fill="url(#home-cta-planet)" />
      <circle cx={CX} cy={HORIZON + 1400} r="1400" className="home-cta__limb" />
      <circle cx={CX} cy={HORIZON + 1400} r="1392" className="home-cta__limb home-cta__limb--inner" />

      {/* Ziggurat silhouette: ink body, double gold outline. */}
      <path d={`${ZIGGURAT} Z`} className="home-cta__zig-body" />
      <path d={ZIGGURAT} className="home-cta__zig" />
      <path d={ZIGGURAT_INNER} className="home-cta__zig home-cta__zig--inner" />
      {/* Chevron finial on the crown. */}
      <path d={`M ${CX - 22} 650 L ${CX} 628 L ${CX + 22} 650 M ${CX - 14} 660 L ${CX} 646 L ${CX + 14} 660`} className="home-cta__zig" />
    </svg>
  );
}

function Flank({ side }) {
  return <span className={`home-cta__flank home-cta__flank--${side}`} aria-hidden="true" />;
}

export default function HomeCta() {
  const ref = useRef(null);

  // Stately reveal when the section scrolls in. Content is visible without JS; automated
  // renderers (navigator.webdriver) and reduced-motion visitors see it at rest immediately.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still =
      navigator.webdriver ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return undefined;
    el.classList.add("home-cta--armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("home-cta--in");
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="home-cta" data-design-node="home-cta" className="home-cta" aria-labelledby="home-cta-title">
      <div className="home-cta__backdrop" aria-hidden="true">
        <div className="home-cta__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <svg className="home-cta__orbit" viewBox="-500 -500 1000 1000" focusable="false">
          <ellipse rx="490" ry="130" />
          <path d="M -500 -14 v -10 h 10 M -500 14 v 10 h 10 M -480 -24 h 10 v 10 M -480 24 h 10 v -10" className="home-cta__target" />
          <path d="M 500 -14 v -10 h -10 M 500 14 v 10 h -10 M 480 -24 h -10 v 10 M 480 24 h -10 v -10" className="home-cta__target" />
        </svg>
        <Sunrise />
      </div>

      {/* Double-ruled frame, stepped at each corner, four-point-star keystones top and bottom. */}
      <div className="home-cta__frame" aria-hidden="true">
        <span className="home-cta__corner home-cta__corner--tl" />
        <span className="home-cta__corner home-cta__corner--tr" />
        <span className="home-cta__corner home-cta__corner--bl" />
        <span className="home-cta__corner home-cta__corner--br" />
        <span className="home-cta__keystone home-cta__keystone--top" />
        <span className="home-cta__keystone home-cta__keystone--bottom" />
      </div>

      <div className="home-cta__inner">
        <div className="home-cta__crown" aria-hidden="true">
          <Fan />
        </div>

        <h2 id="home-cta-title" className="home-cta__title">
          <span className="home-cta__line">Your next big move</span>{" "}
          <span className="home-cta__line">starts with an idea.</span>
        </h2>

        <p className="home-cta__lede">Let&rsquo;s turn it into something real.</p>

        <div className="home-cta__actions">
          <Flank side="left" />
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
          <Flank side="right" />
        </div>
      </div>
    </section>
  );
}
