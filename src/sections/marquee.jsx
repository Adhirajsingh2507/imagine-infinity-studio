import { useEffect, useRef } from "react";
import { prefersStill } from "../lib/wire3d.js";
import "./marquee.css";

// Oversized type band (decisions §8): the four pillars, repeated across the full width in
// outlined display type, sliding sideways as the page scrolls (two rows, opposite ways).
// Decorative — the same words are real text in the hero and the pillars section.

const LINE = "Marketing × Website & CRM × Optimisation × AI × ";

export default function Marquee() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill()) return undefined;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.setProperty("--x", ((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} id="marquee" data-design-node="marquee" className="marquee wipe" aria-hidden="true">
      <p className="marquee__row">{LINE.repeat(4)}</p>
      <p className="marquee__row marquee__row--back">{LINE.repeat(4)}</p>
    </div>
  );
}
