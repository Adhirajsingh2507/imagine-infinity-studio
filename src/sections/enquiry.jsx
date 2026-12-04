import { useEffect, useId, useRef, useState } from "react";
import "./enquiry.css";

// Contact · Enquiry — "Contact creates action". Visual-first redesign (content/decisions.md §1d,
// batch 3): a calmer composition, mirrored about the vertical axis. One stepped, double-ruled
// frame — the form's panel, crowned by a fan — over a faint mirrored star field; its fields come
// in mirrored pairs and the call to action is centred beneath them. Below a double-rule divider,
// "Prefer a direct conversation?" with the three direct channels in a mirrored row of thin gold
// line icons. Fields use --text-body (16 px minimum, no zoom on phones); focus is gold.
//
// Pre-fill: contact-hero's invitations dispatch `enquiry:prefill` with one of NEEDS; the form
// sets "What do you need help with?" to it and focuses the next empty field. No new fields.
//
// No backend (owner's decision): submitting validates the fields, then offers two hand-offs —
// WhatsApp and email — each with the enquiry pre-filled and URL-encoded. Copy is from
// content/site-copy.md (Contact · Enquiry form), unchanged.

const WHATSAPP_NUMBER = "918910224894";
const EMAIL = "hello@imagineinfinity.studio";

const NEEDS = ["Marketing", "Website & CRM", "Optimisation", "AI", "A combination of services"];

const EMPTY = { name: "", business: "", email: "", need: "", project: "" };

// Field order is also the order errors are focused in.
const FIELDS = ["name", "business", "email", "need", "project"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Please tell us your name.";
  if (!v.email.trim()) e.email = "Please add your work email.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "That email doesn’t look quite right — please check it.";
  if (!v.need) e.need = "Please choose what you need help with.";
  if (!v.project.trim()) e.project = "Please tell us a little about your project.";
  else if (v.project.trim().length < 10) e.project = "A few more words would help us understand the project.";
  return e;
}

function compose(v) {
  const name = v.name.trim();
  const business = v.business.trim();
  const lines = ["Hello Imagine Infinity Studio,", "", `Name: ${name}`];
  if (business) lines.push(`Business: ${business}`);
  lines.push(`Work email: ${v.email.trim()}`, `I need help with: ${v.need}`, "", "About the project:", v.project.trim());
  const body = lines.join("\n");
  const subject = `Project enquiry — ${v.need} — ${business || name}`;
  return {
    whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`,
    email: `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}

function isAutomated() {
  try {
    return navigator.webdriver === true;
  } catch {
    return false;
  }
}

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const left = Array.from({ length: 20 }, () => ({
    x: 3 + rand() * 40,
    y: 3 + rand() * 92,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.2 + rand() * 0.38,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

export default function Enquiry() {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false); // validate live only after a first attempt
  const [ready, setReady] = useState(null); // { whatsapp, email } once the enquiry is valid
  const [status, setStatus] = useState("");
  const refs = useRef({});
  const readyRef = useRef(null);
  const sectionRef = useRef(null);
  const submitRef = useRef(null);
  const valuesRef = useRef(values);
  const pendingFocus = useRef(null);
  valuesRef.current = values;

  const id = (f) => `${uid}-${f}`;

  // Stately reveal once the section enters view. Content is visible by default; the hidden
  // starting state applies only after JS arms it (never under reduced motion or automated
  // renderers, which must see the finished composition).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined" || isAutomated()) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // contact-hero's invitations: choose that existing option, then focus the next empty field
  // (after "need", wrapping to the top; the submit button if every field is filled). The hero
  // is already scrolling smoothly to #enquiry, so focus does not scroll.
  useEffect(() => {
    function onPrefill(event) {
      const option = typeof event.detail === "string" ? event.detail : "";
      if (!NEEDS.includes(option)) return;
      const next = { ...valuesRef.current, need: option };
      setValues(next);
      setErrors((prev) => (prev.need ? { ...prev, need: undefined } : prev));
      setReady(null); // back to the form if the hand-off was showing
      setStatus("");
      const at = FIELDS.indexOf("need");
      const order = [...FIELDS.slice(at + 1), ...FIELDS.slice(0, at)];
      pendingFocus.current = order.find((f) => !next[f].trim()) ?? "submit";
    }
    window.addEventListener("enquiry:prefill", onPrefill);
    return () => window.removeEventListener("enquiry:prefill", onPrefill);
  }, []);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const el = target === "submit" ? submitRef.current : refs.current[target];
    el?.focus({ preventScroll: true });
  });

  function update(field, value) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) {
      const e = validate(next);
      setErrors((prev) => (prev[field] && !e[field] ? { ...prev, [field]: undefined } : prev));
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const e = validate(values);
    setErrors(e);
    const invalid = FIELDS.filter((f) => e[f]);
    if (invalid.length) {
      setStatus(
        invalid.length === 1
          ? "One field needs attention before we can continue."
          : `${invalid.length} fields need attention before we can continue.`,
      );
      refs.current[invalid[0]]?.focus();
      return;
    }
    setReady(compose(values));
    setStatus("Your enquiry is ready. Choose WhatsApp or email to send it.");
    // Move focus to the hand-off panel once it has rendered.
    requestAnimationFrame(() => readyRef.current?.focus());
  }

  function edit() {
    setReady(null);
    setStatus("");
    requestAnimationFrame(() => refs.current.name?.focus());
  }

  function fieldProps(field) {
    const err = errors[field];
    return {
      id: id(field),
      name: field,
      value: values[field],
      onChange: (e) => update(field, e.target.value),
      ref: (el) => (refs.current[field] = el),
      "aria-invalid": err ? "true" : undefined,
      "aria-describedby": err ? id(`${field}-error`) : undefined,
    };
  }

  function fieldError(field) {
    return errors[field] ? (
      <p className="enquiry__error" id={id(`${field}-error`)}>
        <span className="enquiry__error-mark" aria-hidden="true" />
        {errors[field]}
      </p>
    ) : null;
  }

  return (
    <section
      ref={sectionRef}
      id="enquiry"
      data-design-node="enquiry"
      className="enquiry"
      aria-labelledby={id("title")}
    >
      <div className="enquiry__stars" aria-hidden="true">
        {STARS.map((p, i) => (
          <span
            key={i}
            style={{ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%`, width: p.s, height: p.s, opacity: p.o.toFixed(2) }}
          />
        ))}
      </div>

      <div className="enquiry__inner">
        {/* The section's one frame: a double rule stepped in at each corner, crowned by a fan. */}
        <div className="enquiry__panel">
          <span className="enquiry__corner enquiry__corner--tl" aria-hidden="true" />
          <span className="enquiry__corner enquiry__corner--tr" aria-hidden="true" />
          <span className="enquiry__corner enquiry__corner--bl" aria-hidden="true" />
          <span className="enquiry__corner enquiry__corner--br" aria-hidden="true" />
          <div className="enquiry__crown" aria-hidden="true">
            <Fan />
          </div>

          <h2 id={id("title")} className="enquiry__sr">
            Enquiry form
          </h2>
          <p className="enquiry__status" role="status" aria-live="polite">
            {status}
          </p>

          {ready ? (
            <div className="enquiry__ready" ref={readyRef} tabIndex={-1} aria-labelledby={id("ready")}>
              <p className="enquiry__eyebrow">
                <span className="enquiry__flank enquiry__flank--left" aria-hidden="true" />
                <span className="enquiry__eyebrow-text">Ready to send</span>
                <span className="enquiry__flank enquiry__flank--right" aria-hidden="true" />
              </p>
              <h3 id={id("ready")} className="enquiry__ready-title">
                Thank you, {values.name.trim().split(/\s+/)[0]}.
              </h3>
              <p className="enquiry__ready-body">
                Your enquiry is written. Choose how you’d like to send it — it opens pre-filled, so
                you can review it before it goes.
              </p>
              <div className="enquiry__actions">
                <a className="enquiry__send" href={ready.whatsapp} target="_blank" rel="noopener noreferrer">
                  Send on WhatsApp <span aria-hidden="true">↗</span>
                  <span className="enquiry__sr"> (opens in a new tab)</span>
                </a>
                <a className="enquiry__send" href={ready.email}>
                  Send by email <span aria-hidden="true">↗</span>
                </a>
              </div>
              <button type="button" className="enquiry__edit" onClick={edit}>
                Edit my enquiry
              </button>
            </div>
          ) : (
            <form className="enquiry__form" noValidate onSubmit={onSubmit} aria-labelledby={id("title")}>
              <p className="enquiry__hint">
                Fields marked <span aria-hidden="true">*</span>
                <span className="enquiry__sr">“required”</span> are required.
              </p>

              <div className="enquiry__grid">
                <div className="enquiry__field">
                  <label htmlFor={id("name")}>
                    Your name <Req />
                  </label>
                  <input type="text" autoComplete="name" required {...fieldProps("name")} />
                  {fieldError("name")}
                </div>

                <div className="enquiry__field">
                  <label htmlFor={id("business")}>Business name</label>
                  <input type="text" autoComplete="organization" {...fieldProps("business")} />
                </div>

                <div className="enquiry__field">
                  <label htmlFor={id("email")}>
                    Work email <Req />
                  </label>
                  <input type="email" autoComplete="email" inputMode="email" required {...fieldProps("email")} />
                  {fieldError("email")}
                </div>

                <div className="enquiry__field">
                  <label htmlFor={id("need")}>
                    What do you need help with? <Req />
                  </label>
                  <div className="enquiry__select">
                    <select required {...fieldProps("need")}>
                      <option value="" disabled>
                        Choose one
                      </option>
                      {NEEDS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <svg className="enquiry__chevron" viewBox="0 0 16 12" width="14" height="10" aria-hidden="true" focusable="false">
                      <path d="M2 2 L8 8 L14 2" />
                      <path d="M5 2 L8 5 L11 2" />
                    </svg>
                  </div>
                  {fieldError("need")}
                </div>

                <div className="enquiry__field enquiry__field--wide">
                  <label htmlFor={id("project")}>
                    Tell us a little about your project <Req />
                  </label>
                  <textarea rows={5} required {...fieldProps("project")} />
                  {fieldError("project")}
                </div>
              </div>

              <div className="enquiry__submit-row">
                <button type="submit" className="button enquiry__submit" ref={submitRef}>
                  Start the Conversation <span aria-hidden="true">↗</span>
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="enquiry__divider" aria-hidden="true">
          <span className="enquiry__rule enquiry__rule--left" />
          <span className="enquiry__diamond" />
          <span className="enquiry__rule enquiry__rule--right" />
        </div>

        <div className="enquiry__direct">
          <h2 id={id("direct")} className="enquiry__direct-title">
            Prefer a <span className="enquiry__key">direct</span> conversation?
          </h2>
          <ul className="enquiry__channels">
            <li className="enquiry__channel">
              <MailIcon />
              <a href={`mailto:${EMAIL}`}>
                <span className="enquiry__sr">Email: </span>
                {EMAIL}
              </a>
            </li>
            <li className="enquiry__channel">
              <ChatIcon />
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
                <span className="enquiry__sr">WhatsApp: </span>
                +91 89102 24894
                <span className="enquiry__sr"> (opens in a new tab)</span>
              </a>
            </li>
            <li className="enquiry__channel">
              <PinIcon />
              <span>Kolkata, India</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Req() {
  return (
    <span className="enquiry__req" aria-hidden="true">
      *
    </span>
  );
}

// Fan crowning the panel: a half-disc of ribs under two arcs and a solid keystone.
function Fan() {
  const ribs = [20, 40, 60, 80, 100, 120, 140, 160];
  return (
    <svg className="enquiry__fan" viewBox="0 0 120 64" focusable="false">
      {ribs.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={(60 + 14 * Math.cos(a)).toFixed(2)}
            y1={(60 - 14 * Math.sin(a)).toFixed(2)}
            x2={(60 + 46 * Math.cos(a)).toFixed(2)}
            y2={(60 - 46 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 12 60 A 48 48 0 0 1 108 60" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="enquiry__fan-core" />
    </svg>
  );
}

/* Thin gold line icons, symmetrical about their vertical axis, square joins. */
function Icon({ children }) {
  return (
    <svg
      className="enquiry__icon"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function MailIcon() {
  return (
    <Icon>
      <rect x="4" y="8" width="24" height="16" />
      <path d="M4 8 L16 17 L28 8" />
      <path d="M4 24 L12.5 15.5 M28 24 L19.5 15.5" />
    </Icon>
  );
}

function ChatIcon() {
  return (
    <Icon>
      <path d="M5 6 H27 V21 H19 L16 26 L13 21 H5 Z" />
      <path d="M10 11.5 H22 M12 15.5 H20" />
    </Icon>
  );
}

function PinIcon() {
  return (
    <Icon>
      <path d="M16 28 L7 15 A9.5 9.5 0 1 1 25 15 Z" />
      <path d="M16 9 L19 12 L16 15 L13 12 Z" />
    </Icon>
  );
}
