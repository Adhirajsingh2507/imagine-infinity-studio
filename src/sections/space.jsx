import { useRef } from "react";
import { draw, mesh, useCanvasLoop, prefersStill } from "../lib/wire3d.js";
import { look } from "../lib/look.js";
import "./space.css";

// The wireframe space behind every page (decisions §7): a faceted gold valley — ice-cut ridges
// either side of a straight road — under a faint star field. Scrolling drives the camera down
// the road (the "vertical drive"); the mouse, or the phone's tilt once the visitor allows it,
// turns the view a little. A soft gold light drifts behind the lines as the page goes on (the
// colour shifts from chapter to chapter), and a faint film grain sits over the whole page.
// Decorative only. Reduced motion: one still frame, no drift, still grain.

const STEP = 2; // grid spacing, world units
const SCROLL_UNITS = 1 / 28; // world units per scrolled pixel
const DRIFT = 0.35; // units per second while idle

// Faceted ridges: sharp-crested folds that rise away from the road.
function height(x, z) {
  const side = Math.min(1, Math.max(0, (Math.abs(x) - 3) / 10));
  if (!side) return 0;
  const a = 1 - Math.abs(Math.sin(x * 0.31 + z * 0.17));
  const b = 1 - Math.abs(Math.sin(x * 0.13 - z * 0.11 + 1.7));
  const c = 1 - Math.abs(Math.sin(z * 0.07 + x * 0.05));
  return side * side * (a * 2.2 + b * 4.5 + c * 6);
}

const STARS = (() => {
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 140 }, () => [r() * 2 - 1, r() * 0.55, r() < 0.15 ? 1.6 : 1, 0.25 + r() * 0.6]);
})();

export default function Space() {
  const ref = useRef(null);
  const glowRef = useRef(null);
  const st = useRef(null);
  if (!st.current) st.current = { z: 0, drift: 0, terrain: { m: mesh(), fade: [4, 64], nearFade: [0.5, 5], alpha: 0.9 } };

  useCanvasLoop(
    ref,
    (ctx, w, h, dt) => {
      const s = st.current;
      const still = prefersStill();
      const phone = w < 700;
      if (!still) s.drift += dt * DRIFT;
      const target = window.scrollY * SCROLL_UNITS + s.drift;
      s.z += (target - s.z) * (still || !dt ? 1 : 1 - Math.exp(-dt * 4));
      const l = look(dt);
      // the light wanders across the frame over the length of the page
      const max = document.documentElement.scrollHeight - innerHeight;
      const f = max > 0 ? scrollY / max : 0;
      glowRef.current?.style.setProperty("transform", `translate3d(${(Math.sin(f * Math.PI * 3) * w * 0.28).toFixed(0)}px, ${((0.18 + 0.5 * Math.sin(f * Math.PI)) * h).toFixed(0)}px, 0)`);
      const cam = { x: l.x * 0.6, y: 2.1, z: s.z, yaw: l.x * 0.14, pitch: -0.12 - l.y * 0.05, fov: phone ? 1.15 : 0.95, near: 0.1 };

      // stars: fixed to the sky, they only turn with the view
      const sky = h * 0.5;
      ctx.fillStyle = "rgb(232,216,166)";
      for (const [u, v, size, a] of STARS) {
        const x = ((u - cam.yaw * 0.8 + 1.5) % 2) - 1;
        ctx.globalAlpha = a * 0.7;
        ctx.fillRect((x * 0.5 + 0.5) * w, (v + cam.pitch * 0.4) * sky, size, size);
      }
      ctx.globalAlpha = 1;

      // terrain rebuilt around the camera each frame (it never ends)
      const m = s.terrain.m;
      m.p.length = 0;
      m.s.length = 0;
      const nx = phone ? 14 : 20; // half-width in cells
      const nz = phone ? 24 : 32;
      const z0 = Math.floor(cam.z / STEP) * STEP;
      const cols = nx * 2 + 1;
      for (let j = 0; j < nz; j++) {
        const z = z0 + j * STEP;
        for (let i = 0; i < cols; i++) {
          const x = (i - nx) * STEP;
          m.p.push(x, height(x, z), z);
          const k = j * cols + i;
          if (i) m.s.push(k - 1, k);
          if (j) m.s.push(k - cols, k);
          if (i && j && (i + j) % 2) m.s.push(k - cols - 1, k); // facet diagonals
        }
      }
      // road edges and centre dashes
      const base = m.p.length / 3;
      for (let j = 0; j < nz; j++) {
        const z = z0 + j * STEP;
        m.p.push(-1.4, 0, z, 1.4, 0, z, 0, 0, z, 0, 0, z + STEP * 0.45);
        const k = base + j * 4;
        if (j) m.s.push(k - 4, k, k - 3, k + 1);
        m.s.push(k + 2, k + 3);
      }
      draw(ctx, w, h, [s.terrain], cam);
    },
    { fixed: true },
  );

  return (
    <>
      <div id="space" data-design-node="space" className="space" aria-hidden="true">
        <div ref={glowRef} className="space__glow" />
        <canvas ref={ref} className="space__canvas" />
        <div className="space__veil" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
