import { useRef } from "react";
import { draw, infinity, progressOf, useCanvasLoop, prefersStill } from "../lib/wire3d.js";
import { look } from "../lib/look.js";
import { useReveal } from "../lib/reveal.js";
import "./cta-block.css";
import Split from "../lib/split.js";

// Shared closing call to action (home-cta, services-cta): a wireframe ∞ — the studio's mark as a
// glass-like line sculpture — turning slowly while the scroll dollies the camera towards it.

const LOOP = infinity(1.6, 0.28, 140, 10);

export default function CtaBlock({ id, title, line, action, href }) {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const st = useRef({ spin: 0, item: { m: LOOP, fade: [3, 8] } });
  useReveal(ref);

  useCanvasLoop(canvasRef, (ctx, w, h, dt) => {
    const s = st.current;
    if (!prefersStill()) s.spin += dt * 0.15;
    const p = ref.current ? progressOf(ref.current) : 0.5;
    const l = look(dt);
    Object.assign(s.item, { ry: s.spin + l.x * 0.3, rx: Math.PI / 2 - 0.45 + (p - 0.5) * 0.6 + l.y * 0.12 });
    const fit = Math.min(1, (w / h) * 0.9);
    draw(ctx, w, h, [s.item], { x: 0, y: 0, z: -(5.6 - p * 1.6) / fit, fov: 0.7 }, { width: 1 });
  });

  return (
    <section ref={ref} id={id} data-design-node={id} className="cta-block" aria-labelledby={`${id}-title`}>
      <canvas ref={canvasRef} className="cta-block__canvas" aria-hidden="true" />
      <div className="cta-block__inner wrap">
        <h2 id={`${id}-title`} className="cta-block__title display split">
          <Split>{title}</Split>
        </h2>
        <p className="lead rv" style={{ "--d": 1 }}>
          {line}
        </p>
        <a className="btn rv" style={{ "--d": 2 }} href={href}>
          {action} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
