import { useCallback, useEffect, useRef, useState } from "react";
import { PILLARS, PillarModel } from "../lib/pillar-models.js";
import { useReveal } from "../lib/reveal.js";
import "./pillars.css";
import Split from "../lib/split.js";

// Home · the four pillars as a minimal product catalogue (decisions §7): one wireframe model
// per pillar on a technical sheet, its number, name, line and link. Four columns on laptops; a
// native scroll-snap swipe row with visible previous/next controls on phones.

export default function Pillars() {
  const ref = useRef(null);
  const rowRef = useRef(null);
  const [current, setCurrent] = useState(0);
  useReveal(ref);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const w = row.firstElementChild?.offsetWidth || 1;
        setCurrent(Math.min(PILLARS.length - 1, Math.round(row.scrollLeft / w)));
      });
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => row.removeEventListener("scroll", onScroll);
  }, []);

  const go = useCallback((i) => {
    const row = rowRef.current;
    const item = row?.children[i];
    if (item) row.scrollTo({ left: item.offsetLeft - row.offsetLeft, behavior: "smooth" });
  }, []);

  return (
    <section ref={ref} id="pillars" data-design-node="pillars" className="pillars" aria-labelledby="pillars-title">
      <header className="pillars__head wrap">
        <p className="label rv">Four pillars. Infinite possibilities.</p>
        <h2 id="pillars-title" className="title split" style={{ "--d": 1 }}>
          <Split>Everything your business needs to <span className="gold">move forward.</span></Split>
        </h2>
      </header>

      <ul ref={rowRef} className="pillars__row" aria-label="The four pillars">
        {PILLARS.map((p, i) => (
          <li key={p.id} className="pillars__item rv" style={{ "--d": i + 2 }}>
            <article className="pillars__card" aria-labelledby={`pillar-${p.id}`} data-cursor="Explore">
              <PillarModel pillar={p.id} className="pillars__model mask" />
              <div className="pillars__text">
                <p className="pillars__num label">{p.n}</p>
                <h3 id={`pillar-${p.id}`} className="pillars__name">
                  {p.name}
                </h3>
                <p className="pillars__copy">
                  <strong>{p.hook}</strong> {p.text}
                </p>
                <a className="link pillars__link" href={`services.html#svc-${p.id}`}>
                  {p.cta} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="swipe-controls pillars__controls">
        <button type="button" aria-label="Previous pillar" aria-disabled={current === 0} onClick={() => go(Math.max(0, current - 1))}>
          ←
        </button>
        <p aria-live="polite">
          {String(current + 1).padStart(2, "0")} / 04
        </p>
        <button type="button" aria-label="Next pillar" aria-disabled={current === PILLARS.length - 1} onClick={() => go(Math.min(PILLARS.length - 1, current + 1))}>
          →
        </button>
      </div>
    </section>
  );
}
