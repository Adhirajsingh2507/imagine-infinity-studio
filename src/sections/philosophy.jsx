import { useEffect, useRef } from "react";
import "./philosophy.css";

// About · Our philosophy.
// Three principles, each a quiet "this over that": the first word large in the thin display
// serif, the thing it outranks smaller and receding. They sit on a single rising line across a
// wide, low field of light. The light is the only decorative device.
const PRINCIPLES = [
  {
    id: "curiosity",
    lead: "Curiosity",
    over: "over convention.",
    body: "We question the standard approach and explore better possibilities.",
  },
  {
    id: "execution",
    lead: "Execution",
    over: "over empty promises.",
    body: "Ideas matter. What we build and deliver matters more.",
  },
  {
    id: "progress",
    lead: "Progress",
    over: "over complacency.",
    body: "We keep exploring new tools, technologies and ways to create value.",
  },
];

export default function Philosophy() {
  const ref = useRef(null);

  // Principles settle in once as they enter view. Content is visible by default; the hidden
  // starting state only applies once JS has marked the section as observable.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="philosophy"
      data-design-node="philosophy"
      className="philosophy"
      aria-labelledby="philosophy-title"
    >
      <div className="philosophy__light" aria-hidden="true">
        <span className="philosophy__bloom philosophy__bloom--violet" />
        <span className="philosophy__bloom philosophy__bloom--gold" />
      </div>

      <h2 id="philosophy-title" className="philosophy__title">Our philosophy</h2>

      <ol className="philosophy__list">
        {PRINCIPLES.map(({ id, lead, over, body }, i) => (
          <li key={id} className="philosophy__item">
            <span className="philosophy__index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")} /
            </span>
            <h3 className="philosophy__principle">
              <span className="philosophy__lead">{lead}</span>{" "}
              <span className="philosophy__over">{over}</span>
            </h3>
            <p className="philosophy__body">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
