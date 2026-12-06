import { useEffect, useRef } from "react";
import { PROJECTS, PILLAR_LABEL, ProjectPlate, indexOf } from "../lib/projects.js";
import { useReveal } from "../lib/reveal.js";
import { prefersStill } from "../lib/wire3d.js";
import "./selected-work.css";

// Home · selected work as an editorial gallery (decisions §7). On laptops the section pins and
// the five plates travel sideways as the visitor scrolls down (a scroll-controlled sequence);
// on phones, under reduced motion and without JS it is a plain swipe row.

export default function SelectedWork() {
  const ref = useRef(null);
  const trackRef = useRef(null);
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

  return (
    <section ref={ref} id="selected-work" data-design-node="selected-work" className="selected-work" aria-labelledby="selected-work-title">
      <div className="selected-work__pin">
        <header className="selected-work__head wrap">
          <div>
            <p className="label rv">Less talk. More creation.</p>
            <h2 id="selected-work-title" className="title rv" style={{ "--d": 1 }}>
              We imagine it. <span className="gold">We make it happen.</span>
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
              <a className="selected-work__card" href="work.html">
                <ProjectPlate project={p} />
                <span className="selected-work__meta">
                  <span className="label">
                    {indexOf(p)} — {PILLAR_LABEL[p.pillar]}
                  </span>
                  <span className="selected-work__name">{p.name}</span>
                  <span className="selected-work__disc">{p.discipline}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
