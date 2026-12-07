import { useRef } from "react";
import { box, draw, merge, sphere, ring, transformed, useCanvasLoop, prefersStill } from "../lib/wire3d.js";
import { useReveal } from "../lib/reveal.js";
import "./philosophy.css";
import Split from "../lib/split.js";

// About · Our philosophy: three uniform principles, each with a small wireframe emblem turning
// slowly — curiosity a sphere with an orbit (looking around), execution a built cube, progress
// a rising stair. Copy unchanged.

// Five blocks stepping up and forward — a stair that keeps rising.
const stair = () =>
  merge(...Array.from({ length: 5 }, (_, i) => transformed(box(0.42, 0.3 + i * 0.32, 0.8), (x, y, z) => [x - 0.84 + i * 0.42, y - 0.9 + (0.3 + i * 0.32) / 2, z])));

const PRINCIPLES = [
  { id: "curiosity", lead: "Curiosity", over: "over convention.", body: "We question the standard approach and explore better possibilities.", m: merge(sphere(0.8, 6, 10, 40), transformed(ring(1.15, 72), (x, y, z) => [x, z * 0.4, z])) },
  { id: "execution", lead: "Execution", over: "over empty promises.", body: "Ideas matter. What we build and deliver matters more.", m: merge(box(1.2, 1.2, 1.2), box(0.6, 0.6, 0.6)) },
  { id: "progress", lead: "Progress", over: "over complacency.", body: "We keep exploring new tools, technologies and ways to create value.", m: stair() },
];

function Emblem({ m }) {
  const ref = useRef(null);
  const st = useRef({ spin: 0.5, item: { m, rx: 0.35, fade: [2.6, 5] } });
  useCanvasLoop(ref, (ctx, w, h, dt) => {
    const s = st.current;
    if (!prefersStill()) s.spin += dt * 0.3;
    s.item.ry = s.spin;
    draw(ctx, w, h, [s.item], { x: 0, y: 0, z: -3.8, fov: 0.75 }, { width: 1.1 });
  });
  return <canvas ref={ref} className="philosophy__emblem mask" aria-hidden="true" />;
}

export default function Philosophy() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section ref={ref} id="philosophy" data-design-node="philosophy" className="philosophy wipe" aria-labelledby="philosophy-title">
      <div className="wrap">
        <h2 id="philosophy-title" className="title split">
          <Split>Our <span className="gold">philosophy</span></Split>
        </h2>
        <ol className="philosophy__list">
          {PRINCIPLES.map((p, i) => (
            <li key={p.id} className="philosophy__item rv" style={{ "--d": i + 1 }}>
              <Emblem m={p.m} />
              <p className="label">0{i + 1}</p>
              <h3 className="philosophy__principle">
                <span className="gold">{p.lead}</span> {p.over}
              </h3>
              <p className="body">{p.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
