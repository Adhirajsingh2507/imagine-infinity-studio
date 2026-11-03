import { useEffect, useRef } from "react";
import "./pillars.css";

// Home · Section 2 — Four pillars. "Home creates curiosity."
// The mockup's row of four image-led cards, each with a small numbered label and an arrow.
// No photos have been supplied yet, so each card's image is a labelled placeholder frame lit
// in that pillar's own visual language — Marketing: a cinematic key light and anamorphic
// streak; Website & CRM: the glow of a screen turned in 3D space; Optimisation: points of
// discovery across a dark field; AI: a halo around a core with connected nodes. All of it is
// light (static radial gradients drifting on transform/opacity), the only decorative device.
// Cards lean toward a fine pointer (3D-feeling tilt + parallax light); still otherwise.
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
    lights: ["key", "streak", "fill"],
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
    lights: ["screen", "glint", "fill"],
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
    lights: ["field", "p1", "p2", "p3", "p4", "p5", "p6"],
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
    lights: ["halo", "core", "n1", "n2"],
  },
];

export default function Pillars() {
  const listRef = useRef(null);

  // Tilt: cards lean toward a fine pointer. Only writes four custom properties per card, once
  // per animation frame; the transform itself is composited. Off for touch and reduced motion.
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof window === "undefined" || !window.matchMedia) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pending = null;

    const apply = () => {
      frame = 0;
      if (!pending) return;
      const { card, x, y } = pending;
      pending = null;
      card.style.setProperty("--tilt-x", `${(y * -7).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`);
      card.style.setProperty("--light-x", x.toFixed(3));
      card.style.setProperty("--light-y", y.toFixed(3));
    };

    const onMove = (e) => {
      if (!fine.matches || reduce.matches || e.pointerType !== "mouse") return;
      const card = e.target.closest?.(".pillars__card");
      if (!card || !list.contains(card)) return;
      const r = card.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      card.dataset.tilt = "on";
      pending = { card, x, y };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = (e) => {
      const card = e.target.closest?.(".pillars__card");
      if (!card || card.contains(e.relatedTarget)) return;
      if (pending?.card === card) pending = null;
      card.dataset.tilt = "off";
      for (const p of ["--tilt-x", "--tilt-y", "--light-x", "--light-y"]) card.style.removeProperty(p);
    };

    list.addEventListener("pointermove", onMove, { passive: true });
    list.addEventListener("pointerout", onLeave, { passive: true });
    return () => {
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerout", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="pillars" data-design-node="pillars" className="pillars" aria-labelledby="pillars-title">
      <div className="pillars__light" aria-hidden="true">
        <span className="pillars__bloom pillars__bloom--violet" />
        <span className="pillars__bloom pillars__bloom--gold" />
      </div>

      <header className="pillars__head">
        <p className="pillars__eyebrow">Four pillars. Infinite possibilities.</p>
        <h2 id="pillars-title" className="pillars__title">
          Everything your business needs to move forward.
        </h2>
      </header>

      <ol className="pillars__list" ref={listRef}>
        {PILLARS.map((p, i) => (
          <li key={p.id} className="pillars__item">
            <article className={`pillars__card pillars__card--${p.id}`} aria-labelledby={`pillars-${p.id}`}>
              <figure className="pillars__media media-placeholder" aria-label={`Image coming soon: ${p.media}`}>
                <span className="pillars__scene" aria-hidden="true">
                  {p.lights.map((l) => (
                    <span key={l} className={`pillars__glow pillars__glow--${l}`} />
                  ))}
                </span>
                <figcaption className="pillars__caption" aria-hidden="true">
                  {p.caption} · soon
                </figcaption>
              </figure>

              <div className="pillars__body">
                <span className="pillars__index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <h3 id={`pillars-${p.id}`} className="pillars__name">
                  {p.title}
                </h3>
                <p className="pillars__tagline">{p.tagline}</p>
                <p className="pillars__text">{p.body}</p>
                <a className="pillars__link" href={p.href}>
                  {p.cta}
                  <svg
                    className="pillars__arrow"
                    viewBox="0 0 16 16"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M5 11L11 5M6 5h5v5" />
                  </svg>
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
