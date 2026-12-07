import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECTS, PILLAR_LABEL, ProjectPlate, indexOf } from "../lib/projects.js";
import { useReveal } from "../lib/reveal.js";
import { prefersStill } from "../lib/wire3d.js";
import "./selected-work.css";
import Split from "../lib/split.js";

// Home · selected work as an editorial gallery (decisions §7). On laptops the section pins and
// the five plates travel sideways as the visitor scrolls down (a scroll-controlled sequence);
// on phones, under reduced motion and without JS it is a plain swipe row.

export default function SelectedWork() {
  const ref = useRef(null);
  const trackRef = useRef(null);
  const countRef = useRef(null);
  const [current, setCurrent] = useState(0);
  useReveal(ref);

  useEffect(() => {
    const sec = ref.current;
    const track = trackRef.current;
    if (!sec || !track || prefersStill()) return undefined;
    const mq = window.matchMedia("(min-width: 961px)");
    let raf = 0;
    let span = 0;
    const measure = () => {
      span = mq.matches ? Math.max(0, track.scrollWidth - track.clientWidth) : 0;
      sec.style.setProperty("--span", `${span}px`);
      sec.toggleAttribute("data-pinned", span > 0);
      track.style.transform = "";
      tick();
    };
    function tick() {
      raf = 0;
      if (!span) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      track.style.transform = `translate3d(${(-p * span).toFixed(1)}px,0,0)`;
      sec.style.setProperty("--p", p.toFixed(4));
      const n = String(Math.min(PROJECTS.length, 1 + Math.floor(p * PROJECTS.length))).padStart(2, "0");
      if (countRef.current && countRef.current.textContent !== n) countRef.current.textContent = n;
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    mq.addEventListener("change", measure);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Phones (a native swipe row): track the card in view for the previous/next controls.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        [...track.children].forEach((c, i) => {
          if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(track.children[best].offsetLeft + track.children[best].offsetWidth / 2 - mid)) best = i;
        });
        setCurrent(best);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  const go = useCallback((i) => {
    const track = trackRef.current;
    const c = track?.children[i];
    if (c) track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: prefersStill() ? "auto" : "smooth" });
  }, []);
  const last = PROJECTS.length - 1;

  return (
    <section ref={ref} id="selected-work" data-design-node="selected-work" className="selected-work" aria-labelledby="selected-work-title">
      <div className="selected-work__pin">
        <header className="selected-work__head wrap">
          <div>
            <p className="label rv">Less talk. More creation.</p>
            <h2 id="selected-work-title" className="title split" style={{ "--d": 1 }}>
              <Split>We imagine it. <span className="gold">We make it happen.</span></Split>
            </h2>
          </div>
          <div className="selected-work__aside rv" style={{ "--d": 2 }}>
            <p className="body">A selection of brands, campaigns and digital experiences brought to life by our studio.</p>
            <a className="link" href="work.html">
              View All Projects <span aria-hidden="true">↗</span>
            </a>
          </div>
        </header>

        <ul ref={trackRef} className="selected-work__track" aria-label="Selected projects">
          {PROJECTS.map((p, i) => (
            <li key={p.id} className="selected-work__item rv" style={{ "--d": i + 2, "--ratio": p.ratio }}>
              <a className="selected-work__card" href="work.html" data-cursor="Explore">
                <ProjectPlate project={p} className="mask" />
                <span className="selected-work__meta">
                  <span className="label">
                    {indexOf(p)} — {PILLAR_LABEL[p.pillar]}
                  </span>
                  <span className="selected-work__name">
                    {p.name} <span className="selected-work__arrow" aria-hidden="true">↗</span>
                  </span>
                  <span className="selected-work__disc">{p.discipline}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="swipe-controls selected-work__controls">
          <button type="button" aria-label="Previous project" aria-disabled={current === 0} onClick={() => go(Math.max(0, current - 1))}>
            ←
          </button>
          <p aria-live="polite">
            {String(current + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
          </p>
          <button type="button" aria-label="Next project" aria-disabled={current === last} onClick={() => go(Math.min(last, current + 1))}>
            →
          </button>
        </div>

        <div className="selected-work__progress wrap" aria-hidden="true">
          <span className="label">
            <span ref={countRef}>01</span> / 05
          </span>
          <span className="selected-work__bar" />
        </div>
      </div>
    </section>
  );
}
