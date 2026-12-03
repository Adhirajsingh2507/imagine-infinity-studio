import { useEffect, useRef } from "react";
import "./footer.css";

// Global footer (content/site-copy.md · GLOBAL FOOTER) — the closing frame of every page.
// Visual-first pass (decisions §1d): one stepped frame (the ziggurat crest), the setting
// sunburst as the one large central visual, the fan crowning the logo only, cream text at the
// readable sizes (--text-body / --text-label), ornament drawn in from the centre by
// stroke-dashoffset, and the map credits on every page in one compact line.
// Art Deco × orbita, strictly mirrored about the vertical axis: a ziggurat-stepped double rule
// across the top with a keystone, a half sunburst rising from the bottom edge like a setting
// sun, one thin orbit with target brackets, a mirrored star field. Centred: fan crown, the
// owner's logo at poster scale (original white), the line and tagline between
// mirrored chevron flanks, the five page links and the social row in tracked caps, then a
// double rule and the copyright.
//
// `current` (optional) is the page id ("home", "services", "work", "about", "contact") so the
// footer marks the current page the same way the nav does.
const PAGES = [
  { id: "home", label: "Home", href: "index.html" },
  { id: "services", label: "Services", href: "services.html" },
  { id: "work", label: "Our Work", href: "work.html" },
  { id: "about", label: "About", href: "about.html" },
  { id: "contact", label: "Contact", href: "contact.html" },
];

// Instagram and LinkedIn URLs have not been supplied yet: they render as non-links marked
// "coming soon" until the owner provides them (set `href` to switch one on).
const SOCIAL = [
  { id: "instagram", label: "Instagram", href: null },
  { id: "linkedin", label: "LinkedIn", href: null },
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/918910224894" },
];

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 18 }, () => ({
    x: 2 + rand() * 44,
    y: 4 + rand() * 70,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.4,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Half sunburst rising from the bottom edge: 19 rays from 0° to 180°, alternating long and
// short, symmetric about the vertical axis, with two arcs at the hub.
function Sunset() {
  const rays = Array.from({ length: 19 }, (_, i) => i * 10);
  return (
    <svg className="footer__sunset" viewBox="-500 -500 1000 500" preserveAspectRatio="xMidYMax meet" focusable="false">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r0 = 150;
        const r1 = i % 2 ? 330 : 490;
        return (
          <line
            key={deg}
            x1={(r0 * Math.cos(a)).toFixed(2)}
            y1={(-r0 * Math.sin(a)).toFixed(2)}
            x2={(r1 * Math.cos(a)).toFixed(2)}
            y2={(-r1 * Math.sin(a)).toFixed(2)}
            pathLength="1"
            className={i % 2 ? "footer__ray--short" : undefined}
          />
        );
      })}
      <path d="M -130 0 A 130 130 0 0 1 130 0" pathLength="1" className="footer__ring" />
      <path d="M -140 0 A 140 140 0 0 1 140 0" className="footer__ring-fine" />
    </svg>
  );
}

// Fan crowning the logo: ribs under two arcs and a solid keystone.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="footer__fan" viewBox="0 0 120 64" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 14 * Math.cos(a)).toFixed(2)}
            y1={(60 - 14 * Math.sin(a)).toFixed(2)}
            x2={(60 + 48 * Math.cos(a)).toFixed(2)}
            y2={(60 - 48 * Math.sin(a)).toFixed(2)}
            pathLength="1"
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" pathLength="1" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" pathLength="1" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="footer__fan-core" />
      <path d="M 0 61 H 120" pathLength="1" />
    </svg>
  );
}

export default function Footer({ current } = {}) {
  const ref = useRef(null);

  // Stately reveal: ornament draws in from the centre once the footer scrolls into view.
  // Without JS, or with reduced motion, everything simply shows.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer ref={ref} id="footer" data-design-node="footer" className="footer">
      <div className="footer__backdrop" aria-hidden="true">
        <div className="footer__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
            />
          ))}
        </div>
        <div className="footer__sunset-wrap">
          <Sunset />
        </div>
        <svg className="footer__orbit" viewBox="-500 -60 1000 120" preserveAspectRatio="none" focusable="false">
          <ellipse rx="496" ry="56" pathLength="1" />
        </svg>
        <span className="footer__target footer__target--left" />
        <span className="footer__target footer__target--right" />
      </div>

      {/* Ziggurat top edge: a double rule that steps up twice to a keystone at the centre. */}
      <div className="footer__crest" aria-hidden="true">
        <span className="footer__crest-rule footer__crest-rule--outer" />
        <span className="footer__crest-rule footer__crest-rule--mid" />
        <span className="footer__crest-rule footer__crest-rule--inner" />
        <span className="footer__keystone" />
      </div>

      <div className="footer__inner">
        <div className="footer__brand">
          <div className="footer__crown" aria-hidden="true">
            <Fan />
          </div>
          <img
            className="footer__logo"
            src="/assets/logo.webp"
            alt="Imagine Infinity Studio"
            width="800"
            height="341"
            loading="lazy"
            decoding="async"
          />
          <p className="footer__line">Marketing. Digital Experiences. Discoverability. AI.</p>
          <p className="footer__tagline">
            <span className="footer__flank footer__flank--left" aria-hidden="true" />
            <span className="footer__tagline-text">Built for what&rsquo;s next.</span>
            <span className="footer__flank footer__flank--right" aria-hidden="true" />
          </p>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          <ul className="footer__row">
            {PAGES.map(({ id, label, href }) => (
              <li key={id}>
                <a className="footer__link" href={href} aria-current={current === id ? "page" : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="footer__row footer__row--social" aria-label="Social">
          {SOCIAL.map(({ id, label, href }) => (
            <li key={id}>
              {href ? (
                <a className="footer__link footer__link--social" href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                  <span className="footer__arrow" aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className="footer__soon">
                  {label}
                  <span className="footer__soon-note">Coming soon</span>
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="footer__base">
          <span className="footer__base-rule" aria-hidden="true" />
          <p className="footer__legal">© 2026 Imagine Infinity Studio. All rights reserved.</p>
          {/* Earth film and film-still sources (decisions §2, §1d): on every page, one compact line.
              OSM (ODbL) and DataMeet (CC BY 4.0) require credit. */}
          <p className="footer__legal footer__credits">
            Earth film: imagery NASA Blue Marble &amp; Black Marble and USGS Landsat · map data ©{" "}
            <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap contributors</a> ·
            India boundaries DataMeet,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
