import { useCallback, useEffect, useId, useRef, useState } from "react";
import "./nav.css";

// Global nav (CLAUDE.md · Shared components · nav) — Art Deco, mirrored about the centre.
//
// Laptop: three columns of equal outer width — Home · Services · Work on the left, the emblem
// and IMAGINE ∞ INFINITY STUDIO wordmark at the centre, About · Contact · "Start a Project ↗" on
// the right. Beneath the bar runs a double gold rule that steps up into a chevron pediment
// under the emblem. Phone/tablet: the emblem stays centred, the menu toggle on the right is
// balanced by a fan of the same size on the left, and the links open in a centred
// stepped-frame panel. The CTA lives in the right-hand list so one <nav> holds every link.
//
// `current` is the page id ("home", "services", "work", "about", "contact"); that link gets
// aria-current="page".
const PAGES = [
  { id: "home", label: "Home", href: "index.html" },
  { id: "services", label: "Services", href: "services.html" },
  { id: "work", label: "Work", href: "work.html" },
  { id: "about", label: "About", href: "about.html" },
  { id: "contact", label: "Contact", href: "contact.html" },
];
const LEFT = PAGES.slice(0, 3);
const RIGHT = PAGES.slice(3);

const MOBILE_QUERY = "(max-width: 1200px)";

function NavLink({ page, current, onClick }) {
  return (
    <li className="nav__item">
      <a
        className="nav__link"
        href={page.href}
        aria-current={current === page.id ? "page" : undefined}
        onClick={onClick}
      >
        {page.label}
      </a>
    </li>
  );
}

// Fan ornament: a quarter-sunburst of thin gold rays over a stepped base. Mirrored by CSS.
function Fan({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 24" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M20 22 L2 22" />
        <path d="M20 22 L4 13" />
        <path d="M20 22 L10 6" />
        <path d="M20 22 L20 2" />
        <path d="M20 22 L30 6" />
        <path d="M20 22 L36 13" />
        <path d="M20 22 L38 22" />
        <path d="M12 22 A8 8 0 0 1 28 22" />
      </g>
    </svg>
  );
}

export default function Nav({ current } = {}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const menuId = useId();

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Scrolled state: one passive listener, coalesced to a frame.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // While open: Escape closes (focus back to the toggle), a click outside closes, and growing
  // past the breakpoint closes.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e) => {
      if (!panelRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target)) close();
    };
    const mq = window.matchMedia(MOBILE_QUERY);
    const onMq = (e) => {
      if (!e.matches) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  const className = ["nav", scrolled && "nav--scrolled", open && "nav--open"].filter(Boolean).join(" ");
  const onLink = () => close();

  return (
    <header id="nav" data-design-node="nav" className={className}>
      <span className="nav__ground" aria-hidden="true" />

      <div className="nav__inner">
        {/* Phone: a fan mirroring the toggle's place, so the bar stays symmetrical. */}
        <span className="nav__balance" aria-hidden="true">
          <Fan className="nav__fan" />
        </span>

        <a className="nav__brand" href="index.html" aria-label="Imagine Infinity Studio — home">
          <span className="nav__emblem">
            <img
              className="nav__logo"
              src="/assets/Logo.jpeg"
              alt="Imagine Infinity Studio"
              width="1600"
              height="1600"
              decoding="async"
            />
          </span>
          <span className="nav__wordmark" aria-hidden="true">
            <span className="nav__chev">‹</span>
            Imagine <span className="nav__infinity">∞</span> Infinity Studio
            <span className="nav__chev">›</span>
          </span>
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__sr">{open ? "Close menu" : "Menu"}</span>
          <span className="nav__toggle-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <div ref={panelRef} id={menuId} className="nav__panel">
          {/* Phone panel only: stepped corners and a crowning fan. */}
          <span className="nav__corner nav__corner--tl" aria-hidden="true" />
          <span className="nav__corner nav__corner--tr" aria-hidden="true" />
          <span className="nav__corner nav__corner--bl" aria-hidden="true" />
          <span className="nav__corner nav__corner--br" aria-hidden="true" />
          <Fan className="nav__panel-fan" />
          <nav className="nav__links" aria-label="Main">
            <ul className="nav__list nav__list--left">
              {LEFT.map((p) => (
                <NavLink key={p.id} page={p} current={current} onClick={onLink} />
              ))}
            </ul>
            <ul className="nav__list nav__list--right">
              {RIGHT.map((p) => (
                <NavLink key={p.id} page={p} current={current} onClick={onLink} />
              ))}
              <li className="nav__item nav__item--cta">
                <a className="nav__cta" href="contact.html" onClick={onLink}>
                  Start a Project <span className="nav__arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Base: double rule, stepping up into a chevron pediment beneath the emblem. */}
      <div className="nav__base" aria-hidden="true">
        <span className="nav__rule" />
        <svg className="nav__pediment" viewBox="0 0 120 14" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M0 9.5 H30 V6.5 H42 V3.5 H52 L60 0.8 L68 3.5 H78 V6.5 H90 V9.5 H120" />
            <path d="M0 12.5 H32 V9.5 H44 V6.5 H54 L60 4.4 L66 6.5 H76 V9.5 H88 V12.5 H120" />
          </g>
          <path d="M60 8 L62.2 10.2 L60 12.4 L57.8 10.2 Z" fill="currentColor" />
        </svg>
        <span className="nav__rule" />
      </div>
    </header>
  );
}
