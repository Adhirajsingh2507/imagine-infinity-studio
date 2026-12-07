import { useEffect, useRef, useState } from "react";
import { prefersStill } from "../lib/wire3d.js";
import { useReveal } from "../lib/reveal.js";
import "./still-hero.css";
import "./about-hero.css";
import Split from "../lib/split.js";

// About hero as a scroll-triggered image sequence (decisions §7): the hero pins while the Earth
// film's five stills (untouched) cross-fade from orbit down to Kolkata as the visitor scrolls,
// under a flat ink tint; the copy stays put. Reduced motion / automation: the West Bengal still
// alone (decisions §1d), no pin.

const FRAMES = ["1-sun", "2-earth", "3-india", "4-bengal", "5-kolkata"];
const NAMES = ["Orbit", "Earth", "India", "West Bengal", "Kolkata"];

export default function AboutHero() {
  const ref = useRef(null);
  const [seq, setSeq] = useState(false);
  const [frame, setFrame] = useState(3);
  useReveal(ref, 0.05);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill()) return undefined;
    setSeq(true);
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = (el.querySelector(".about-hero__track") ?? el).getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      el.style.setProperty("--q", p.toFixed(3));
      setFrame(Math.min(FRAMES.length - 1, Math.floor(p * FRAMES.length)));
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

  const shown = seq ? FRAMES : ["4-bengal"];
  const current = seq ? frame : 0;

  return (
    <section ref={ref} id="about-hero" data-design-node="about-hero" className={`about-hero${seq ? " about-hero--seq" : ""}`} aria-labelledby="about-hero-title">
      <div className="about-hero__track">
      <div className="about-hero__pin still-hero">
        <div className="still-hero__media" aria-hidden="true">
          {shown.map((id, i) => (
            <picture key={id} data-on={i <= current ? "" : undefined}>
              <source media="(orientation: portrait)" srcSet={`/assets/film/${id}-9x16.jpg`} width="1080" height="1920" />
              <img src={`/assets/film/${id}-16x9.jpg`} alt="" width="1920" height="1080" decoding="async" loading={i === 0 ? "eager" : "lazy"} />
            </picture>
          ))}
        </div>

        {seq && (
          <p className="about-hero__hud label" aria-hidden="true">
            {String(frame + 1).padStart(2, "0")} / 05 — {NAMES[frame]}
          </p>
        )}

        <div className="still-hero__copy wrap">
          <p className="label rv">About</p>
          <h1 id="about-hero-title" className="display split" style={{ "--d": 1 }}>
            <Split>We think <span className="gold">beyond the obvious.</span></Split>
          </h1>
          <p className="still-hero__statement rv" style={{ "--d": 2 }}>
            A studio for businesses that refuse to stand still.
          </p>
        </div>
      </div>
      </div>

      <div className="about-hero__after">
        <div className="still-hero__text">
          <p className="body rv" style={{ "--d": 1 }}>
            Imagine Infinity Studio brings marketing, digital experiences, optimisation and AI together to help businesses adapt to a changing world.
          </p>
          <p className="body rv" style={{ "--d": 2 }}>
            We believe the best work happens when creative thinking meets technical execution — and both are connected to a real business objective.
          </p>
        </div>
      </div>
    </section>
  );
}
