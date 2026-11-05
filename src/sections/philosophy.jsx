import { useEffect, useRef } from "react";
import "./philosophy.css";
import { starPath } from "../lib/ornament.js";

// About · Our philosophy — Art Deco.
// A mirrored composition filling the frame: a fan crowns the poster heading, a chevron double
// rule sits under it, and three identical portals stand in a row. Each portal has a stepped
// pediment with a fan, a double-ruled frame and the principle ("Curiosity" in Anton, then "over
// convention." in wide-tracked caps across a chevron divider). The centre portal stands
// highest, so the row is symmetrical about the vertical axis. On reveal the ornament draws out
// from the centre, the centre portal rises first and the two side portals follow together.
const PRINCIPLES = [
  {
    id: "curiosity",
    numeral: "I",
    lead: "Curiosity",
    over: "over convention.",
    body: "We question the standard approach and explore better possibilities.",
  },
  {
    id: "execution",
    numeral: "II",
    lead: "Execution",
    over: "over empty promises.",
    body: "Ideas matter. What we build and deliver matters more.",
  },
  {
    id: "progress",
    numeral: "III",
    lead: "Progress",
    over: "over complacency.",
    body: "We keep exploring new tools, technologies and ways to create value.",
  },
];

// Fan rays: a half sunburst from the centre of the base line.
function fanRays(cx, cy, r0, r1, count) {
  const rays = [];
  for (let i = 0; i <= count; i++) {
    const a = Math.PI - (Math.PI * i) / count;
    rays.push(
      `M${(cx + r0 * Math.cos(a)).toFixed(2)} ${(cy - r0 * Math.sin(a)).toFixed(2)}` +
        `L${(cx + r1 * Math.cos(a)).toFixed(2)} ${(cy - r1 * Math.sin(a)).toFixed(2)}`
    );
  }
  return rays.join("");
}

const CROWN_RAYS = fanRays(120, 80, 14, 40, 12);
const HEAD_RAYS = fanRays(100, 60, 12, 56, 18);

// Stepped pediment: three steps up to a flat top, then mirrored down. Two parallel outlines
// make the double rule.
function Pediment() {
  return (
    <svg className="philosophy__pediment" viewBox="0 0 240 84" aria-hidden="true" focusable="false">
      <path className="philosophy__pediment-fill" d="M0 84V62H36V42H72V22H168V42H204V62H240V84Z" />
      <path d="M0 83V61H35V41H71V21H169V41H205V61H240" />
      <path d="M6 83V67H41V47H77V27H163V47H199V67H234" />
      <path className="philosophy__fan" d={CROWN_RAYS} />
      <path className="philosophy__fan" d="M106 80A14 14 0 0 1 134 80" />
    </svg>
  );
}

function ChevronRule({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 16" aria-hidden="true" focusable="false">
      <path d="M0 6H78M0 10H78M122 6H200M122 10H200" />
      <path d="M82 2L88 8L82 14M90 2L96 8L90 14M118 2L112 8L118 14M110 2L104 8L110 14" />
      <path className="philosophy__jewel" d={starPath(100, 8, 5)} />
    </svg>
  );
}

export default function Philosophy() {
  const ref = useRef(null);

  // Content is visible by default; the hidden starting state only applies once JS has marked
  // the section as observable and motion is allowed.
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
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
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
      <div className="philosophy__backdrop" aria-hidden="true">
        <span className="philosophy__sunburst" />
      </div>

      <div className="philosophy__frame" aria-hidden="true">
        <span className="philosophy__corner philosophy__corner--tl" />
        <span className="philosophy__corner philosophy__corner--tr" />
        <span className="philosophy__corner philosophy__corner--bl" />
        <span className="philosophy__corner philosophy__corner--br" />
      </div>

      <div className="philosophy__inner">
        <header className="philosophy__head">
          <svg className="philosophy__head-fan" viewBox="0 0 200 64" aria-hidden="true" focusable="false">
            <path className="philosophy__fan" d={HEAD_RAYS} />
            <path className="philosophy__fan" d="M88 60A12 12 0 0 1 112 60" />
            <path d="M0 60H200M24 63H176" />
          </svg>
          <h2 id="philosophy-title" className="philosophy__title">
            Our philosophy
          </h2>
          <ChevronRule className="philosophy__rule" />
        </header>

        <ol className="philosophy__list">
          {PRINCIPLES.map(({ id, numeral, lead, over, body }) => (
            <li key={id} className={`philosophy__item philosophy__item--${id}`}>
              <Pediment />
              <div className="philosophy__portal">
                <span className="philosophy__numeral" aria-hidden="true">
                  {numeral}
                </span>
                <h3 className="philosophy__principle">
                  <span className="philosophy__lead">{lead}</span>{" "}
                  <ChevronRule className="philosophy__divider" />
                  <span className="philosophy__over">{over}</span>
                </h3>
                <p className="philosophy__body">{body}</p>
                <svg className="philosophy__base" viewBox="0 0 120 12" aria-hidden="true" focusable="false">
                  <path d="M0 2H120M18 6H102M40 10H80" />
                </svg>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
