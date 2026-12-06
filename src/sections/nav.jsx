import { useCallback, useEffect, useId, useRef, useState } from "react";
import "./nav.css";

// Global nav: the logo, five links (current page marked), a full-screen menu on phones.
// Transparent over the film and heroes; a thin dark band once the page scrolls.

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

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close(true);
    };
    const mq = window.matchMedia(MOBILE_QUERY);
    const onMq = (e) => {
      if (!e.matches) close();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  const className = ["nav", scrolled && "nav--scrolled", open && "nav--open"].filter(Boolean).join(" ");

  return (
    <header id="nav" data-design-node="nav" className={className}>
      <div className="nav__inner">
        <a className="nav__brand" href="index.html" aria-label="Imagine Infinity Studio — home">
          <img className="nav__logo" src="/assets/logo.webp" alt="Imagine Infinity Studio" width="800" height="341" />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__toggle-text">{open ? "Close" : "Menu"}</span>
          <span className="nav__toggle-icon" aria-hidden="true" />
        </button>

        <nav ref={panelRef} id={menuId} className="nav__panel" aria-label="Main">
          <ul className="nav__list">
            {PAGES.map((p, i) => (
              <li key={p.id} className="nav__item">
                <a
                  className="nav__link"
                  href={p.href}
                  aria-current={current === p.id ? "page" : undefined}
                  onClick={() => close()}
                >
                  <span className="nav__index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="nav__panel-foot label label--muted" aria-hidden="true">
            Kolkata, India · 22.57° N 88.36° E
          </p>
        </nav>
      </div>
    </header>
  );
}
