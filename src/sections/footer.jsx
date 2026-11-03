import "./footer.css";

// Global footer (content/site-copy.md · GLOBAL FOOTER).
// A quiet close to every page: the wordmark and line, the five page links, the social row and
// the copyright, set over one low, enormous violet horizon of light with a faint peach-gold
// field beside it. The light is the only decorative device.
//
// `current` (optional) is the page id ("home", "services", "work", "about", "contact") so the
// footer can mark the current page the same way the nav does.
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

export default function Footer({ current } = {}) {
  return (
    <footer id="footer" data-design-node="footer" className="footer">
      <div className="footer__light" aria-hidden="true">
        <span className="footer__bloom footer__bloom--horizon" />
        <span className="footer__bloom footer__bloom--gold" />
      </div>

      <div className="footer__inner">
        <div className="footer__brand">
          <p className="footer__wordmark">
            <span>Imagine</span>
            <span className="footer__infinity" aria-hidden="true">∞</span>
            <span>Infinity Studio</span>
          </p>
          <p className="footer__line">Marketing. Digital Experiences. Discoverability. AI.</p>
          <p className="footer__tagline">Built for what&rsquo;s next.</p>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          <ul className="footer__list">
            {PAGES.map(({ id, label, href }) => (
              <li key={id}>
                <a className="footer__link" href={href} aria-current={current === id ? "page" : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="footer__social" aria-label="Social">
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
                  <span className="footer__soon-note"> · coming soon</span>
                </span>
              )}
            </li>
          ))}
        </ul>

        <p className="footer__legal">© 2026 Imagine Infinity Studio. All rights reserved.</p>
      </div>
    </footer>
  );
}
