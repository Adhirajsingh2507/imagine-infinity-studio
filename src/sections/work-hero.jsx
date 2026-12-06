import { useRef } from "react";
import { PROJECTS, PILLAR_LABEL, indexOf } from "../lib/projects.js";
import { useReveal } from "../lib/reveal.js";
import "./work-hero.css";
import Split from "../lib/split.js";

// Work hero: the headline over the wireframe space, and the catalogue's contents — the five
// projects as an editorial index (each links down to the catalogue). Copy unchanged.

export default function WorkHero() {
  const ref = useRef(null);
  useReveal(ref, 0.05);
  return (
    <section ref={ref} id="work-hero" data-design-node="work-hero" className="work-hero" aria-labelledby="work-hero-title">
      <div className="work-hero__inner wrap">
        <div className="work-hero__copy">
          <p className="label rv">Selected work</p>
          <h1 id="work-hero-title" className="display split" style={{ "--d": 1 }}>
            <Split>Ideas are only <span className="gold">the beginning.</span></Split>
          </h1>
          <p className="lead rv" style={{ "--d": 2 }}>
            Explore the campaigns, content and digital experiences we&rsquo;ve created for businesses with different ambitions.
          </p>
        </div>
        <nav className="work-hero__index rv" style={{ "--d": 3 }} aria-label="Projects index">
          <p className="label label--muted">Index</p>
          <ol>
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a href="#projects">
                  <span className="label">{indexOf(p)}</span>
                  <span className="work-hero__name">{p.name}</span>
                  <span className="work-hero__pillar">{PILLAR_LABEL[p.pillar]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
