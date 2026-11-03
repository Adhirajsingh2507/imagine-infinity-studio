import { useCallback, useEffect, useId, useRef, useState } from "react";
import "./nav.css";

// Global nav (CLAUDE.md · Shared components · nav; mockup header).
// Logo emblem + IMAGINE ∞ INFINITY STUDIO wordmark on the left, the five page links in the
// middle, an outlined "Start a Project ↗" on the right. Below 860px the links and the button
// fold into a menu panel behind a toggle.
//
// The bar is transparent so the page's own light shows through it; once the page scrolls it
// gains a quiet translucent ground (opacity only) so links stay legible over content. It adds
// no light of its own — the page's blooms are the design.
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

const MOBILE_QUERY = "(max-width: 860px)";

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

  return (
    <header id="nav" data-design-node="nav" className={className}>
      <span className="nav__ground" aria-hidden="true" />

      <div className="nav__inner">
        <a className="nav__brand" href="index.html" aria-current={current === "home" ? "page" : undefined}>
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
            <span className="nav__wordmark-top">
              Imagine <span className="nav__infinity">∞</span>
            </span>
            <span className="nav__wordmark-sub">Infinity Studio</span>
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
          <span className="nav__toggle-label">{open ? "Close" : "Menu"}</span>
          <span className="nav__toggle-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>

        <div ref={panelRef} id={menuId} className="nav__panel">
          <nav className="nav__links" aria-label="Main">
            <ul className="nav__list">
              {PAGES.map(({ id, label, href }) => (
                <li key={id}>
                  <a
                    className="nav__link"
                    href={href}
                    aria-current={current === id ? "page" : undefined}
                    onClick={() => close()}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a className="nav__cta" href="contact.html" onClick={() => close()}>
            Start a Project <span className="nav__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
