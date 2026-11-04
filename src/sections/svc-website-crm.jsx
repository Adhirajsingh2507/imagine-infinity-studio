import { useEffect, useRef } from "react";
import "./svc-website-crm.css";

// Services · 02 — Website & CRM. The uniform Art Deco pillar treatment (shared with svc-marketing,
// svc-optimisation and svc-ai), mirrored about the vertical axis: only number, copy, board and
// plates differ. Head: a fan crest, a tracked "02 · Website & CRM" label between double rules, the
// poster headline and a chevron rule over the lede. Centre: a wide stepped frame (the media
// placeholder: no screenshots yet) drawn as a triptych of interactive 3D interfaces — a tall
// website screen on the axis (stepped crown, sunburst hero, headline lines and a button plate),
// flanked by two mirrored CRM dashboards set back in perspective, their bars rising in turn and
// leads travelling inward along chevron connectors to the site, all over a faint sunburst.
// Below: three crowned ink plates (the middle one a tier taller), one per thing we build, then the
// closing line and a double-ruled action plate.
// Copy: content/site-copy.md (Service 02 — Website & CRM), unchanged.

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

// Deterministic star field: left half generated, then mirrored for strict symmetry.
const STARS = (() => {
  let seed = 2207;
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
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="svc-web__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// ---- The interface triptych (viewBox 1200 × 600, centre 600,300) --------------------------

// Bar heights (local units, out of 120) for the dashboards — abstract shapes, not data.
const BARS = [52, 78, 64, 96, 84, 112];

// One CRM dashboard, drawn as the LEFT wing in its own 240 × 300 plane, then set back in
// perspective (skew + narrowing). The right wing is this exact drawing mirrored, so the pair is
// symmetrical by construction and twins share their animation delays.
function Dashboard() {
  return (
    <g className="svc-web__wing">
      <rect x="0" y="0" width="240" height="300" className="svc-web__plane" />
      <rect x="7" y="7" width="226" height="286" className="svc-web__plane-inner" />
      {/* Sidebar: a stepped mark and four menu rules. */}
      <path d="M 22 30 H 46 M 26 24 H 42" className="svc-web__ui svc-web__ui--strong" />
      {[60, 80, 100, 120].map((y) => (
        <path key={y} d={`M 22 ${y} H 50`} className="svc-web__ui" />
      ))}
      <path d="M 64 20 V 280" className="svc-web__ui svc-web__ui--faint" />
      {/* Three tiles across the top. */}
      {[78, 128, 178].map((x) => (
        <g key={x}>
          <rect x={x} y="22" width="42" height="34" className="svc-web__tile" />
          <path d={`M ${x + 8} 34 H ${x + 30} M ${x + 8} 44 H ${x + 22}`} className="svc-web__ui" />
        </g>
      ))}
      {/* Bar chart on a baseline: each bar rises in turn. */}
      <path d="M 78 266 H 222" className="svc-web__ui svc-web__ui--strong" />
      {BARS.map((h, i) => (
        <rect
          key={i}
          x={84 + i * 23}
          y={264 - h}
          width="13"
          height={h}
          className={`svc-web__bar svc-web__bar--${i + 1}`}
        />
      ))}
      <path d="M 78 92 H 222" className="svc-web__ui svc-web__ui--faint" />
    </g>
  );
}

// Chevron connector from a wing to the site: a rule with three chevrons pointing inward and a
// lead (diamond) that travels along it. Drawn for the left; the right is mirrored.
function Connector() {
  return (
    <g className="svc-web__link">
      <path d="M 352 300 H 436" className="svc-web__circuit" />
      {[372, 392, 412].map((x, i) => (
        <path key={x} d={`M ${x} 290 L ${x + 10} 300 L ${x} 310`} className={`svc-web__chev svc-web__chev--${i + 1}`} />
      ))}
      <rect x="-6" y="-6" width="12" height="12" className="svc-web__lead" />
    </g>
  );
}

function Board() {
  // Sunburst rays from the centre, every 7.5°; long/short alternate so ray i mirrors ray i + 24.
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  // The site's hero: a small fan rising from the hero floor.
  const heroRibs = [20, 40, 60, 80, 100, 120, 140, 160];
  const wing = "translate(112 172) skewY(-9) scale(0.98 1)";
  return (
    <svg className="svc-web__board" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">
      <g className="svc-web__rays">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const r1 = i % 2 ? 420 : 760;
          return (
            <line
              key={deg}
              x1={(600 + 150 * Math.cos(a)).toFixed(2)}
              y1={(300 + 150 * Math.sin(a)).toFixed(2)}
              x2={(600 + r1 * Math.cos(a)).toFixed(2)}
              y2={(300 + r1 * Math.sin(a)).toFixed(2)}
              className={i % 2 ? "svc-web__ray--short" : undefined}
            />
          );
        })}
      </g>

      {/* Orbit with target brackets at its ends (orbita), around the whole triptych. */}
      <ellipse cx="600" cy="300" rx="540" ry="120" className="svc-web__orbit" />
      <path d="M 48 290 v -12 h 12 M 48 310 v 12 h 12 M 1152 290 v -12 h -12 M 1152 310 v 12 h -12" className="svc-web__target" />

      {/* Wings: the left dashboard, and its mirror image on the right. */}
      <g transform={wing}>
        <Dashboard />
      </g>
      <g transform="translate(1200 0) scale(-1 1)">
        <g transform={wing}>
          <Dashboard />
        </g>
      </g>

      <Connector />
      <g transform="translate(1200 0) scale(-1 1)">
        <Connector />
      </g>

      {/* The site, on the axis: a tall screen with a stepped crown. */}
      <g className="svc-web__site">
        <path d="M 560 92 H 640 M 574 80 H 626 M 588 68 H 612" className="svc-web__crown" />
        <rect x="444" y="104" width="312" height="400" className="svc-web__plane" />
        <rect x="452" y="112" width="296" height="384" className="svc-web__plane-inner" />
        {/* Chrome: a double rule and three diamonds on the axis. */}
        <path d="M 452 140 H 748 M 452 144 H 748" className="svc-web__ui svc-web__ui--strong" />
        {[582, 600, 618].map((x) => (
          <rect key={x} x={x - 3} y="123" width="6" height="6" transform={`rotate(45 ${x} 126)`} className="svc-web__pip" />
        ))}
        {/* Hero: a sunburst fan on the hero floor. */}
        <g className="svc-web__hero">
          {heroRibs.map((deg) => {
            const a = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={(600 + 22 * Math.cos(a)).toFixed(2)}
                y1={(286 - 22 * Math.sin(a)).toFixed(2)}
                x2={(600 + 104 * Math.cos(a)).toFixed(2)}
                y2={(286 - 104 * Math.sin(a)).toFixed(2)}
              />
            );
          })}
          <path d="M 482 286 A 118 118 0 0 1 718 286" />
          <path d="M 490 286 A 110 110 0 0 1 710 286" />
          <path d="M 578 286 A 22 22 0 0 1 622 286 Z" className="svc-web__hero-core" />
          <path d="M 470 287 H 730" />
        </g>
        {/* Headline and lede lines, centred. */}
        <path d="M 520 326 H 680" className="svc-web__ui svc-web__ui--strong svc-web__type" />
        <path d="M 546 346 H 654" className="svc-web__ui svc-web__type" />
        <path d="M 562 362 H 638" className="svc-web__ui svc-web__type" />
        {/* The button: a stepped plate. */}
        <rect x="560" y="384" width="80" height="24" className="svc-web__cta" />
        <path d="M 554 390 v -12 h 12 M 646 390 v -12 h -12 M 554 402 v 12 h 12 M 646 402 v 12 h -12" className="svc-web__ui" />
        {/* Three cards along the floor of the page. */}
        {[476, 556, 636].map((x) => (
          <g key={x}>
            <rect x={x} y="432" width="88" height="44" className="svc-web__tile" />
            <path d={`M ${x + 30} 454 L ${x + 44} 444 L ${x + 58} 454 L ${x + 44} 464 Z`} className="svc-web__ui" />
          </g>
        ))}
        {/* Base: a stepped plinth under the screen. */}
        <path d="M 560 516 H 640 M 574 528 H 626 M 588 540 H 612" className="svc-web__crown" />
      </g>
    </svg>
  );
}

const Arrow = () => (
  <svg
    className="svc-web__arrow"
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

// The crown on a plate: stepped ink tiers carrying the double rule.
const Crown = ({ tall }) => (
  <span className="svc-web__crown-tiers" aria-hidden="true">
    {tall && <span className="svc-web__tier svc-web__tier--3" />}
    <span className="svc-web__tier svc-web__tier--2" />
    <span className="svc-web__tier svc-web__tier--1" />
  </span>
);

export default function SvcWebsiteCrm() {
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
    el.classList.add("svc-web--armed");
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
    <section
      ref={ref}
      id="svc-website-crm"
      data-design-node="svc-website-crm"
      className="svc-web"
      aria-labelledby="svc-website-crm-title"
    >
      <div className="svc-web__backdrop" aria-hidden="true">
        <div className="svc-web__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
      </div>

      {/* Double-ruled frame, stepped at each corner, diamond keystones top and bottom. */}
      <div className="svc-web__frame" aria-hidden="true">
        <span className="svc-web__corner svc-web__corner--tl" />
        <span className="svc-web__corner svc-web__corner--tr" />
        <span className="svc-web__corner svc-web__corner--bl" />
        <span className="svc-web__corner svc-web__corner--br" />
        <span className="svc-web__keystone svc-web__keystone--top" />
        <span className="svc-web__keystone svc-web__keystone--bottom" />
      </div>

      <div className="svc-web__inner">
        <header className="svc-web__head" data-reveal>
          <Fan className="svc-web__fan" />
          <p className="svc-web__eyebrow">
            <span className="svc-web__eyebrow-rule" aria-hidden="true" />
            <span className="svc-web__eyebrow-text">
              <span className="svc-web__index">02</span>
              <span aria-hidden="true" className="svc-web__dot">◆</span> Website &amp; CRM
            </span>
            <span className="svc-web__eyebrow-rule" aria-hidden="true" />
          </p>
          <h2 id="svc-website-crm-title" className="svc-web__title">
            <span className="svc-web__line">The internet doesn&rsquo;t need</span>{" "}
            <span className="svc-web__line">another boring website.</span>
          </h2>
          <span className="svc-web__chevrons" aria-hidden="true" />
          <p className="svc-web__lede">
            We build immersive digital experiences that combine striking design, motion, 3D and
            purposeful functionality.
          </p>
        </header>

        <div className="svc-web__media-wrap" data-reveal>
          <span className="svc-web__media-step" aria-hidden="true" />
          <figure
            className="svc-web__media media-placeholder"
            aria-label="Image coming soon: interactive 3D website and CRM dashboard previews"
          >
            <Board />
            <figcaption className="svc-web__caption" aria-hidden="true">
              Website &amp; CRM previews · coming soon
            </figcaption>
          </figure>
        </div>

        <div className="svc-web__build">
          <h3 className="svc-web__subtitle" data-reveal>
            <span className="svc-web__subtitle-rule" aria-hidden="true" />
            <span className="svc-web__subtitle-text">What we build</span>
            <span className="svc-web__subtitle-rule" aria-hidden="true" />
          </h3>
          <ol className="svc-web__groups">
            {GROUPS.map((g, i) => (
              <li key={g.id} className={`svc-web__group-item svc-web__group-item--${i === 1 ? "centre" : "side"}`} data-reveal>
                <article className="svc-web__group" aria-labelledby={`svc-web-${g.id}`}>
                  <Crown tall={i === 1} />
                  <span className="svc-web__group-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 id={`svc-web-${g.id}`} className="svc-web__group-title">
                    {g.title}
                  </h4>
                  <span className="svc-web__group-rule" aria-hidden="true" />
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

        <div className="svc-web__close" data-reveal>
          <Fan className="svc-web__fan svc-web__fan--close" />
          <p className="svc-web__statement">
            We don&rsquo;t build websites just to occupy a URL. We build digital experiences
            designed to make people stop, explore and act.
          </p>
          <a className="button svc-web__action" href="contact.html">
            <span className="svc-web__action-text">Build Something Different</span>
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
