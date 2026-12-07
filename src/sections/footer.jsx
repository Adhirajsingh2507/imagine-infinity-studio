import { useRef } from "react";
import { useReveal } from "../lib/reveal.js";
import "./footer.css";

// Global footer: the studio line, page links, socials (Instagram/LinkedIn until links arrive),
// legal line and the Earth film's map credits (on every page, decisions §1d).

const PAGES = [
  { id: "home", label: "Home", href: "index.html" },
  { id: "services", label: "Services", href: "services.html" },
  { id: "work", label: "Our Work", href: "work.html" },
  { id: "about", label: "About", href: "about.html" },
  { id: "contact", label: "Contact", href: "contact.html" },
];

const SOCIAL = [
  { id: "instagram", label: "Instagram", href: null },
  { id: "linkedin", label: "LinkedIn", href: null },
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/918910224894" },
];

export default function Footer({ current } = {}) {
  const ref = useRef(null);
  useReveal(ref, 0.1);

  return (
    <footer ref={ref} id="footer" data-design-node="footer" className="footer wipe">
      <div className="footer__inner wrap">
        {current !== "contact" && (
          <a className="footer__cta rv" href="contact.html" data-cursor="Explore">
            <span className="label">Start the conversation</span>
            <span className="footer__cta-word">
              Contact
              <span className="footer__cta-arrow" aria-hidden="true">
                ↗
              </span>
            </span>
          </a>
        )}
        <div className="footer__top">
          <img className="footer__logo rv" src="/assets/logo.webp" alt="Imagine Infinity Studio" width="800" height="341" loading="lazy" decoding="async" />
          <div className="footer__lines rv" style={{ "--d": 1 }}>
            <p className="footer__line">Marketing. Digital Experiences. Discoverability. AI.</p>
            <p className="footer__tag">Built for what&rsquo;s next.</p>
          </div>
        </div>

        <div className="footer__grid rv" style={{ "--d": 2 }}>
          <nav aria-label="Footer">
            <p className="label label--muted footer__head" aria-hidden="true">Index</p>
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
          <div>
            <p className="label label--muted footer__head" aria-hidden="true">Social</p>
            <ul className="footer__list" aria-label="Social">
              {SOCIAL.map(({ id, label, href }) =>
                href ? (
                  <li key={id}>
                    <a className="footer__link" href={href} target="_blank" rel="noopener noreferrer">
                      {label} <span aria-hidden="true">↗</span>
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  </li>
                ) : (
                  <li key={id}>
                    <span className="footer__soon">
                      {label} <span className="footer__soon-note">Coming soon</span>
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
          <div>
            <p className="label label--muted footer__head" aria-hidden="true">Studio</p>
            <p className="footer__place">Kolkata, India</p>
          </div>
        </div>

        <p className="footer__mark" aria-hidden="true">
          Imagine Infinity Studio
        </p>

        <div className="footer__base">
          <p className="footer__legal">© 2026 Imagine Infinity Studio. All rights reserved.</p>
          <p className="footer__legal footer__credits">
            Earth film: imagery NASA Blue Marble &amp; Black Marble and USGS Landsat · map data ©{" "}
            <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap contributors</a> · India
            boundaries DataMeet,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">CC BY 4.0</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
