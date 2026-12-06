import { useRef } from "react";
import { prefersStill } from "../lib/wire3d.js";
import { useReveal } from "../lib/reveal.js";
import "./still-hero.css";
import "./contact-hero.css";
import Split from "../lib/split.js";

// Contact hero: the film's Kolkata still (untouched) under an ink tint; the four invitations are
// buttons that pre-fill "What do you need help with?" in the enquiry form (enquiry:prefill) and
// scroll to it. Copy unchanged.

const INVITATIONS = [
  { text: "A brand to build.", option: "Marketing" },
  { text: "A digital experience to create.", option: "Website & CRM" },
  { text: "A process to optimise.", option: "Optimisation" },
  { text: "An idea for AI.", option: "AI" },
];

function goToEnquiry(option) {
  window.dispatchEvent(new CustomEvent("enquiry:prefill", { detail: option }));
  document.getElementById("enquiry")?.scrollIntoView({ behavior: prefersStill() ? "auto" : "smooth", block: "start" });
}

export default function ContactHero() {
  const ref = useRef(null);
  useReveal(ref, 0.05);
  return (
    <section ref={ref} id="contact-hero" data-design-node="contact-hero" className="contact-hero still-hero" aria-labelledby="contact-hero-title">
      <div className="still-hero__media" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/film/5-kolkata-9x16.jpg" width="1080" height="1920" />
          <img src="/assets/film/5-kolkata-16x9.jpg" alt="" width="1920" height="1080" decoding="async" fetchPriority="high" />
        </picture>
      </div>

      <div className="still-hero__copy wrap">
        <p className="label rv">Everything starts somewhere.</p>
        <h1 id="contact-hero-title" className="display split" style={{ "--d": 1 }}>
          <Split>Tell us what you’re <span className="gold">imagining.</span></Split>
        </h1>
      </div>

      <div className="wrap">
        <ul className="contact-hero__invites rv" style={{ "--d": 2 }} aria-label="Choose what you need help with">
          {INVITATIONS.map(({ text, option }, i) => (
            <li key={option}>
              <button type="button" className="contact-hero__invite" aria-describedby={`contact-hero-hint-${i}`} onClick={() => goToEnquiry(option)}>
                <span className="label">0{i + 1}</span>
                <span className="contact-hero__invite-text">{text}</span>
                <span className="contact-hero__arrow" aria-hidden="true">↓</span>
              </button>
              <span id={`contact-hero-hint-${i}`} className="visually-hidden">
                Chooses {option} in the enquiry form below.
              </span>
            </li>
          ))}
        </ul>
        <div className="contact-hero__close rv" style={{ "--d": 3 }}>
          <p className="lead">Let’s explore what’s possible.</p>
          <a className="btn" href="#enquiry">
            Start the Conversation
          </a>
        </div>
      </div>
    </section>
  );
}
