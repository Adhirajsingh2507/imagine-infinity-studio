import { useEffect, useRef } from "react";
import "./pillars.css";
import { starPath } from "../lib/ornament.js";

// Home · Section 2 — Four pillars. Art Deco × orbita.
// Literally four pillars: each is an identical column — a stepped capital crowned by a fan, a
// double-ruled shaft holding the image frame and copy, and a stepped plinth. One uniform
// treatment (owner's decision); the pillars differ by number, title and copy only. The two
// inner pillars stand higher than the two outer ones, so the colonnade is mirrored about the
// vertical axis. The heading is crowned by a fan and closed by a chevron double rule; a faint
// sunburst rises behind it. On reveal the ornament draws out from the centre, the inner pair
// rises first and the outer pair follows together. Hover/focus lifts a pillar and lights its fan.
//
// No photos yet: each shaft holds a labelled placeholder frame (stepped gold frame, sunburst
// line work, a caption naming what goes there).
const PILLARS = [
  {
    id: "marketing",
    title: "Marketing",
    tagline: "Attention is earned.",
    body: "From scroll-stopping content to full-scale campaigns, we make brands matter.",
    cta: "Explore Marketing",
    href: "services.html#svc-marketing",
    media: "cinematic campaign footage and motion graphics",
    caption: "Campaign footage",
  },
  {
    id: "website-crm",
    title: "Website & CRM",
    tagline: "Not another template.",
    body: "Immersive websites and connected systems built to make an impression.",
    cta: "Explore Website & CRM",
    href: "services.html#svc-website-crm",
    media: "an interactive 3D website and CRM interface",
    caption: "3D interface preview",
  },
  {
    id: "optimisation",
    title: "Optimisation",
    tagline: "Be the answer.",
    body: "Get discovered where your customers search, ask and make decisions.",
    cta: "Explore Optimisation",
    href: "services.html#svc-optimisation",
    media: "a visualised network of search and discovery",
    caption: "Discovery network",
  },
  {
    id: "ai",
    title: "AI",
    tagline: "Make intelligence work.",
    body: "Custom AI agents that converse, qualify, assist and automate.",
    cta: "Explore AI",
    href: "services.html#svc-ai",
    media: "an AI agent and its connected workflows",
    caption: "AI agent demo",
  },
];

// Half sunburst: rays from the centre of a base line.
function fanRays(cx, cy, r0, r1, count) {
  let d = "";
  for (let i = 0; i <= count; i++) {
    const a = Math.PI - (Math.PI * i) / count;
    d +=
      `M${(cx + r0 * Math.cos(a)).toFixed(2)} ${(cy - r0 * Math.sin(a)).toFixed(2)}` +
      `L${(cx + r1 * Math.cos(a)).toFixed(2)} ${(cy - r1 * Math.sin(a)).toFixed(2)}`;
  }
  return d;
}

const HEAD_RAYS = fanRays(100, 60, 12, 56, 18);
const CAPITAL_RAYS = fanRays(120, 52, 12, 34, 10);
const MEDIA_RAYS = fanRays(60, 56, 10, 40, 12);

// Stepped capital: three tiers stepping in to a fan, drawn as two parallel outlines (a double
// rule). Its base is exactly the shaft's width so it sits on the shaft's top rule.
function Capital() {
  return (
    <svg className="pillars__capital" viewBox="0 0 240 72" aria-hidden="true" focusable="false">
      <path className="pillars__capital-ground" d="M0 72V60H20V48H44V36H196V48H220V60H240V72Z" />
      <path d="M0 71V59H19V47H43V35H197V47H221V59H240" />
      <path d="M6 71V65H25V53H49V41H191V53H215V65H234" />
      <path className="pillars__fan" d={CAPITAL_RAYS} />
      <path className="pillars__fan pillars__fan--arc" d="M108 52A12 12 0 0 1 132 52" />
      <path className="pillars__jewel" d={starPath(120, 6, 5)} />
    </svg>
  );
}

// Stepped plinth: three widening rules under the shaft.
function Plinth() {
  return (
    <svg className="pillars__plinth" viewBox="0 0 240 24" aria-hidden="true" focusable="false">
      <path d="M0 1H240M-8 9H248M-16 17H256" />
      <path className="pillars__plinth-thin" d="M-8 12H248M-16 20H256" />
    </svg>
  );
}

function ChevronRule({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 16" aria-hidden="true" focusable="false">
      <path d="M0 6H78M0 10H78M122 6H200M122 10H200" />
      <path d="M82 2L88 8L82 14M90 2L96 8L90 14M118 2L112 8L118 14M110 2L104 8L110 14" />
      <path className="pillars__jewel" d={starPath(100, 8, 5)} />
    </svg>
  );
}

export default function Pillars() {
  const ref = useRef(null);

  // Content is visible by default; the hidden starting state applies only once JS has marked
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
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="pillars"
      data-design-node="pillars"
      className="pillars"
      aria-labelledby="pillars-title"
    >
      <div className="pillars__backdrop" aria-hidden="true">
        <span className="pillars__sunburst" />
      </div>

      <div className="pillars__frame" aria-hidden="true">
        <span className="pillars__corner pillars__corner--tl" />
        <span className="pillars__corner pillars__corner--tr" />
        <span className="pillars__corner pillars__corner--bl" />
        <span className="pillars__corner pillars__corner--br" />
      </div>

      <div className="pillars__inner">
        <header className="pillars__head">
          <svg className="pillars__head-fan" viewBox="0 0 200 64" aria-hidden="true" focusable="false">
            <path className="pillars__fan" d={HEAD_RAYS} />
            <path className="pillars__fan" d="M88 60A12 12 0 0 1 112 60" />
            <path d="M0 60H200M24 63H176" />
          </svg>
          <p className="pillars__eyebrow">Four pillars. Infinite possibilities.</p>
          <h2 id="pillars-title" className="pillars__title">
            Everything your business needs to move forward.
          </h2>
          <ChevronRule className="pillars__rule" />
        </header>

        <ol className="pillars__list">
          {PILLARS.map((p, i) => (
            <li key={p.id} className={`pillars__item pillars__item--${i < 1 || i > 2 ? "outer" : "inner"}`}>
              <article className="pillars__pillar" aria-labelledby={`pillars-${p.id}`}>
                <Capital />
                <div className="pillars__shaft">
                  <span className="pillars__index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 id={`pillars-${p.id}`} className="pillars__name">
                    {p.title}
                  </h3>
                  <ChevronRule className="pillars__divider" />

                  <figure className="pillars__media media-placeholder" aria-label={`Image coming soon: ${p.media}`}>
                    <span className="pillars__media-burst" aria-hidden="true" />
                    <svg className="pillars__media-fan" viewBox="0 0 120 60" aria-hidden="true" focusable="false">
                      <path className="pillars__fan" d={MEDIA_RAYS} />
                      <path d="M50 56A10 10 0 0 1 70 56M8 58H112" />
                    </svg>
                    <figcaption className="pillars__caption" aria-hidden="true">
                      {p.caption} · soon
                    </figcaption>
                  </figure>

                  <p className="pillars__tagline">{p.tagline}</p>
                  <p className="pillars__text">{p.body}</p>
                  <a className="pillars__link" href={p.href}>
                    {p.cta}
                    <svg
                      className="pillars__arrow"
                      viewBox="0 0 16 16"
                      width="16"
                      height="16"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                  </a>
                </div>
                <Plinth />
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
