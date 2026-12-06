import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { prefersStill } from "../lib/wire3d.js";
import { useReveal } from "../lib/reveal.js";
import "./still-hero.css";
import "./services-hero.css";
import Split from "../lib/split.js";

// Services hero: the Earth film's still (2-earth, untouched) full-bleed under an ink tint,
// slowly pushing in as the page scrolls; the headline; a catalogue index of the four pillars.
// It also owns the pinned pillar bar: fixed under the nav while one of the four sheets is on
// screen, the current one marked (aria-current), plain anchors, sideways scroll on phones.

const PILLARS = [
  { n: "01", name: "Marketing", id: "svc-marketing" },
  { n: "02", name: "Website & CRM", id: "svc-website-crm" },
  { n: "03", name: "Optimisation", id: "svc-optimisation" },
  { n: "04", name: "AI", id: "svc-ai" },
];

function PillarBar() {
  const [current, setCurrent] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const els = PILLARS.map((p) => document.getElementById(p.id)).filter(Boolean);
    if (!els.length) return undefined;
    const on = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) on.add(e.target.id);
          else on.delete(e.target.id);
        }
        const hit = PILLARS.find((p) => on.has(p.id));
        setCurrent(hit ? hit.id : null);
      },
      { rootMargin: "-35% 0px -64% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Phones: keep the current pillar centred in the sideways row (the row only, never the page).
  useEffect(() => {
    const list = listRef.current;
    if (!list || !current || list.scrollWidth <= list.clientWidth + 1) return;
    const a = list.querySelector('[aria-current="true"]');
    if (!a) return;
    const left = list.scrollLeft + (a.getBoundingClientRect().left - list.getBoundingClientRect().left) - (list.clientWidth - a.offsetWidth) / 2;
    list.scrollTo({ left, behavior: prefersStill() ? "auto" : "smooth" });
  }, [current]);

  return (
    <nav className={`services-bar${current ? " services-bar--shown" : ""}`} aria-label="Service pillars">
      <ul ref={listRef} className="services-bar__list">
        {PILLARS.map((p) => (
          <li key={p.id}>
            <a className="services-bar__link" href={`#${p.id}`} aria-current={current === p.id ? "true" : undefined}>
              <span className="services-bar__n" aria-hidden="true">
                {p.n}
              </span>
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ServicesHero() {
  const ref = useRef(null);
  const [host, setHost] = useState(null);
  useReveal(ref, 0.05);

  useEffect(() => {
    setHost(document.body);
    const el = ref.current;
    if (!el || prefersStill()) return undefined;
    let raf = 0;
    const tick = () => {
      raf = 0;
      el.style.setProperty("--q", Math.min(1, Math.max(0, scrollY / el.offsetHeight)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} id="services-hero" data-design-node="services-hero" className="services-hero still-hero" aria-labelledby="services-hero-title">
      <div className="still-hero__media" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/film/2-earth-9x16.jpg" width="1080" height="1920" />
          <img src="/assets/film/2-earth-16x9.jpg" alt="" width="1920" height="1080" decoding="async" fetchPriority="high" />
        </picture>
      </div>

      <div className="still-hero__copy wrap">
        <p className="label rv">Services</p>
        <h1 id="services-hero-title" className="display split" style={{ "--d": 1 }}>
          <Split>Four pillars. <span className="gold">One connected studio.</span></Split>
        </h1>
        <div className="still-hero__text">
          <p className="still-hero__statement rv" style={{ "--d": 2 }}>
            We don&rsquo;t just make things look better. We make businesses work better.
          </p>
          <p className="body rv" style={{ "--d": 3 }}>
            Explore the creative, digital and intelligent capabilities that help ambitious businesses stand out and move forward.
          </p>
        </div>
      </div>

      <nav className="services-hero__index wrap rv" style={{ "--d": 4 }} aria-label="The four pillars">
        <ul>
          {PILLARS.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>
                <span className="label">{p.n}</span>
                <span className="services-hero__name">{p.name}</span>
                <span className="services-hero__go" aria-hidden="true">
                  ↓
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {host ? createPortal(<PillarBar />, host) : null}
    </section>
  );
}
