import { useId, useRef, useState } from "react";
import "./enquiry.css";

// Contact · Enquiry form — "Contact creates action".
// No backend (owner's decision): submitting validates the fields, then offers two hand-offs —
// WhatsApp and email — each with the enquiry pre-filled and URL-encoded. A quiet column of
// direct contact details sits beside the form. The light behind it is the only decoration.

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

export default function Enquiry() {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false); // validate live only after a first attempt
  const [ready, setReady] = useState(null); // { whatsapp, email } once the enquiry is valid
  const [status, setStatus] = useState("");
  const refs = useRef({});
  const readyRef = useRef(null);

  const id = (f) => `${uid}-${f}`;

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
        {errors[field]}
      </p>
    ) : null;
  }

  return (
    <section id="enquiry" data-design-node="enquiry" className="enquiry" aria-labelledby={id("title")}>
      <div className="enquiry__light" aria-hidden="true">
        <span className="enquiry__bloom enquiry__bloom--violet" />
        <span className="enquiry__bloom enquiry__bloom--gold" />
      </div>

      <div className="enquiry__layout">
        <aside className="enquiry__direct" aria-labelledby={id("direct")}>
          <h2 id={id("direct")} className="enquiry__direct-title">Prefer a direct conversation?</h2>
          <ul className="enquiry__channels">
            <li>
              <MailIcon />
              <a href={`mailto:${EMAIL}`}>
                <span className="enquiry__sr">Email: </span>
                {EMAIL}
              </a>
            </li>
            <li>
              <ChatIcon />
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
                <span className="enquiry__sr">WhatsApp: </span>
                +91 89102 24894
                <span className="enquiry__sr"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <PinIcon />
              <span>Kolkata, India</span>
            </li>
          </ul>
        </aside>

        <div className="enquiry__panel">
          <h2 id={id("title")} className="enquiry__sr">Enquiry form</h2>
          <p className="enquiry__status" role="status" aria-live="polite">
            {status}
          </p>

          {ready ? (
            <div className="enquiry__ready" ref={readyRef} tabIndex={-1} aria-labelledby={id("ready")}>
              <p className="enquiry__ready-eyebrow">Ready to send</p>
              <h3 id={id("ready")} className="enquiry__ready-title">
                Thank you, {values.name.trim().split(/\s+/)[0]}.
              </h3>
              <p className="enquiry__ready-body">
                Your enquiry is written. Choose how you’d like to send it — it opens pre-filled, so
                you can review it before it goes.
              </p>
              <div className="enquiry__actions">
                <a className="button enquiry__send" href={ready.whatsapp} target="_blank" rel="noopener noreferrer">
                  Send on WhatsApp <span aria-hidden="true">↗</span>
                  <span className="enquiry__sr"> (opens in a new tab)</span>
                </a>
                <a className="button enquiry__send enquiry__send--ghost" href={ready.email}>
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

                <div className="enquiry__field enquiry__field--wide">
                  <label htmlFor={id("email")}>
                    Work email <Req />
                  </label>
                  <input type="email" autoComplete="email" inputMode="email" required {...fieldProps("email")} />
                  {fieldError("email")}
                </div>

                <div className="enquiry__field enquiry__field--wide">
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
                    <svg className="enquiry__chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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

              <button type="submit" className="enquiry__submit">
                Start the Conversation <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}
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

/* 1.5px line icons, low contrast, decorative. */
function Icon({ children }) {
  return (
    <svg
      className="enquiry__icon"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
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
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M4 7l8 6 8-6" />
    </Icon>
  );
}

function ChatIcon() {
  return (
    <Icon>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5" />
    </Icon>
  );
}

function PinIcon() {
  return (
    <Icon>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </Icon>
  );
}
