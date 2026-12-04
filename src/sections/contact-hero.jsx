import { useEffect, useRef } from "react";
import "./contact-hero.css";
import { starPath } from "../lib/ornament.js";

// Contact page hero — "Contact creates action". Visual-first redesign
// (content/decisions.md §1d, batch 3).
// The central visual is the Earth film's own final frame, Kolkata (assets/film/5-kolkata-16x9.jpg
// on landscape, 5-kolkata-9x16.jpg on portrait — protected, shown untouched) behind a flat ink
// tint that keeps every line of text ≥ 4.5:1. Over it, mirrored about the vertical axis: survey
// rings with target brackets marking the city, the one stepped double-ruled frame, a fan crowning
// the headline (the section's only sunburst), the cream headline with its key word in gold, and
// the four invitations as a mirrored row of plates.
// The invitations are buttons: each pre-fills the enquiry form's existing "What do you need help
// with?" field (via the `enquiry:prefill` event, which the enquiry section listens for) and
// scrolls to the form. No new fields.
// Copy: content/site-copy.md (Contact — Hero), word for word. The image is decorative (alt="");
// its credits are in the footer.

const n = (v) => +v.toFixed(2);

// Invitation → the form's existing option (enquiry.jsx NEEDS), in copy order.
const INVITATIONS = [
  { text: "A brand to build.", option: "Marketing" },
  { text: "A digital experience to create.", option: "Website & CRM" },
  { text: "A process to optimise.", option: "Optimisation" },
  { text: "An idea for AI.", option: "AI" },
];
const NUMERALS = ["I", "II", "III", "IV"];

function prefersReducedMotion() {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}

function stillMode() {
  try {
    if (navigator.webdriver === true) return true;
  } catch {
    /* ignore */
  }
  return prefersReducedMotion();
}

function goToEnquiry(option) {
  window.dispatchEvent(new CustomEvent("enquiry:prefill", { detail: option }));
  const target = document.getElementById("enquiry");
  if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

// The headline's crown: a fan of ribs under two arcs and a star keystone, drawn from the centre.
function Fan() {
  const ribs = Array.from({ length: 11 }, (_, i) => 15 + i * 15); // 15° … 165°
  return (
    <svg className="contact-hero__fan" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="contact-hero__draw" d="M 8 100 A 92 92 0 0 1 192 100" pathLength="1" />
      <path className="contact-hero__draw contact-hero__fine" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="1" />
      <path className="contact-hero__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      {ribs.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            className={`contact-hero__draw${i % 2 ? " contact-hero__fine" : ""}`}
            style={{ "--i": Math.abs(i - 5) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + 78 * Math.cos(a))}
            y2={n(100 - 78 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="contact-hero__draw" d="M 0 101 H 200" pathLength="1" />
      <path className="contact-hero__fan-core" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Survey marks over the city (orbita): a ring and a wide orbit, each drawn as two mirrored halves
// from the top centre, with target brackets on the ring's four axes.
function Survey() {
  const r = 300;
  const b = 12;
  const t = 26;
  const bracket = (x, y, sx, sy) => `M ${x + sx * t} ${y + sy * (t - b)} V ${y + sy * t} H ${x + sx * (t - b)}`;
  const target = (x, y) =>
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]
      .map(([sx, sy]) => bracket(x, y, sx, sy))
      .join(" ");
  return (
    <svg className="contact-hero__survey" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
      <path className="contact-hero__draw contact-hero__ring" d={`M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r}`} pathLength="1" />
      <path className="contact-hero__draw contact-hero__ring" d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r}`} pathLength="1" />
      <path className="contact-hero__draw contact-hero__ring contact-hero__ring--wide" d="M 0 -150 A 490 150 0 0 0 0 150" pathLength="1" />
      <path className="contact-hero__draw contact-hero__ring contact-hero__ring--wide" d="M 0 -150 A 490 150 0 0 1 0 150" pathLength="1" />
      <path className="contact-hero__target" d={`${target(-r, 0)} ${target(r, 0)} ${target(0, -r)} ${target(0, r)}`} />
    </svg>
  );
}

// Three nested chevrons pointing down — towards the enquiry form.
function Chevrons() {
  return (
    <svg className="contact-hero__chevrons" viewBox="0 0 48 40" aria-hidden="true" focusable="false">
      <path d="M4 4 L24 16 L44 4" />
      <path d="M10 14 L24 23 L38 14" />
      <path d="M16 24 L24 29 L32 24" />
    </svg>
  );
}

export default function ContactHero() {
  const ref = useRef(null);

  // Stately entrance on load: the city settles, ornament draws in from the centre, the copy rises.
  // Everything is at rest without JS; automated renderers and reduced-motion visitors see the
  // finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMode()) return undefined;
    el.dataset.reveal = "pending";
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => {
        el.dataset.reveal = "done";
      });
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, []);

  return (
    <section
      ref={ref}
      id="contact-hero"
      data-design-node="contact-hero"
      className="contact-hero"
      aria-labelledby="contact-hero-title"
    >
      {/* the central visual: the film's Kolkata still, untouched, under a flat ink tint */}
      <div className="contact-hero__media" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/film/5-kolkata-9x16.jpg" width="1080" height="1920" />
          <img
            className="contact-hero__img"
            src="/assets/film/5-kolkata-16x9.jpg"
            alt=""
            width="1920"
            height="1080"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <span className="contact-hero__tint" />
        <Survey />
      </div>

      {/* the one frame: double rule, stepped corners, four-point-star keystones */}
      <div className="contact-hero__frame" aria-hidden="true">
        <span className="contact-hero__step contact-hero__step--tl" />
        <span className="contact-hero__step contact-hero__step--tr" />
        <span className="contact-hero__step contact-hero__step--bl" />
        <span className="contact-hero__step contact-hero__step--br" />
        <span className="contact-hero__keystone contact-hero__keystone--top" />
        <span className="contact-hero__keystone contact-hero__keystone--bottom" />
      </div>

      <div className="contact-hero__inner">
        <Fan />

        <p className="contact-hero__eyebrow">
          <span className="contact-hero__rule contact-hero__rule--left" aria-hidden="true" />
          <span className="contact-hero__eyebrow-text">Everything starts somewhere.</span>
          <span className="contact-hero__rule contact-hero__rule--right" aria-hidden="true" />
        </p>

        <h1 id="contact-hero-title" className="contact-hero__title">
          <span className="contact-hero__line">Tell us what</span>{" "}
          <span className="contact-hero__line">
            you’re <span className="contact-hero__key">imagining.</span>
          </span>
        </h1>

        <span className="contact-hero__chevron" aria-hidden="true" />

        <ul className="contact-hero__invitations" aria-label="Choose what you need help with">
          {INVITATIONS.map(({ text, option }, i) => (
            <li key={option} className="contact-hero__item" style={{ "--i": i === 1 || i === 2 ? 0 : 1 }}>
              <button
                type="button"
                className="contact-hero__plate"
                aria-describedby={`contact-hero-hint-${i}`}
                onClick={() => goToEnquiry(option)}
              >
                <span className="contact-hero__numeral" aria-hidden="true">
                  {NUMERALS[i]}
                </span>
                <span className="contact-hero__plate-text">{text}</span>
              </button>
              <span id={`contact-hero-hint-${i}`} className="contact-hero__sr">
                Chooses {option} in the enquiry form below.
              </span>
            </li>
          ))}
        </ul>

        <p className="contact-hero__close">Let’s explore what’s possible.</p>

        <a className="button contact-hero__cta" href="#enquiry">
          Start the Conversation
        </a>

        <Chevrons />
      </div>
    </section>
  );
}
