import { useEffect, useRef, useState } from "react";
import Globe from "./globe.jsx";
import { box, draw, merge, ring, sphere, transformed, useCanvasLoop, prefersStill } from "../lib/wire3d.js";
import { canTilt, look, onTiltChange, tapTilt, tiltMode } from "../lib/look.js";
import { useReveal } from "../lib/reveal.js";
import "./home-hero.css";
import Split from "../lib/split.js";

// Home hero (after the Earth film): the spinning globe (unchanged, decisions §2) held in a
// glass-like wireframe cage — a lat/long shell and two tilted orbits carrying small satellites.
// Scrolling turns the cage and lifts the globe (scroll-driven camera); the mouse or the phone's
// tilt turns it too. Phones get the device-orientation prompt: tap to follow, tap to lock.

const TILT_TEXT = {
  off: "Tilt to look around — tap to start",
  follow: "Following your phone — tap to lock the view",
  locked: "View locked — tap to follow again",
  denied: "Motion access was not allowed",
};

const tilted = (m, a) => transformed(m, (x, y, z) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]);
const shell = sphere(1.04, 10, 16, 64);
const orbitA = tilted(ring(1.38, 96), 1.2);
const orbitB = tilted(ring(1.62, 96), -0.9);
const SAT = box(0.07, 0.07, 0.07);

function TiltPrompt() {
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState(tiltMode);
  useEffect(() => {
    setShow(canTilt());
    return onTiltChange(setMode);
  }, []);
  if (!show) return null;
  return (
    <button type="button" className="home-hero__tilt" onClick={tapTilt} aria-pressed={mode === "locked"} disabled={mode === "denied"}>
      <span className="home-hero__tilt-dot" data-mode={mode} aria-hidden="true" />
      {TILT_TEXT[mode]}
    </button>
  );
}

export default function HomeHero() {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const cageRef = useRef(null);
  const st = useRef({ spin: 0, items: [{ m: shell, alpha: 0.75 }, { m: orbitA }, { m: orbitB }] });
  useReveal(ref, 0.2);

  useCanvasLoop(cageRef, (ctx, w, h, dt) => {
    const s = st.current;
    const sec = ref.current;
    const q = sec ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / sec.offsetHeight)) : 0;
    stageRef.current?.style.setProperty("--q", q.toFixed(3));
    if (!prefersStill()) s.spin += dt * 0.12;
    const l = look(dt);
    const ry = s.spin + q * 1.4 + l.x * 0.3;
    const rx = 0.35 + q * 0.5 + l.y * 0.15;
    // satellites ride the orbits
    const satMesh = merge(
      ...[1.2, -0.9, 1.2].map((tilt, i) => {
        const a = s.spin * (i === 1 ? -1.6 : 1.1) + i * 2.1;
        const r = i === 1 ? 1.62 : 1.38;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        return transformed(SAT, (u, v, w2) => [u + x, v - z * Math.sin(tilt), w2 + z * Math.cos(tilt)]);
      }),
    );
    const items = [...s.items, { m: satMesh }];
    // the globe's planet fills 67% of its box; its box is the stage's shorter side × 0.78
    // (× 0.94 on upright phones, where the globe has its own stage — home-hero.css)
    const k = innerWidth <= 860 && innerHeight > innerWidth ? 0.94 : 0.78;
    const planetPx = Math.min(w, h) * k * 0.6725 * 0.5;
    const fov = 0.6;
    const f = h / 2 / Math.tan(fov / 2);
    const d = (f * 1.04) / planetPx;
    for (const it of items) Object.assign(it, { ry, rx, fade: [d - 1.7, d + 1.7] });
    draw(ctx, w, h, items, { x: 0, y: 0, z: -d, fov }, { width: 1 });
  });

  return (
    <section ref={ref} id="home-hero" data-design-node="home-hero" className="home-hero" aria-labelledby="home-hero-title">
      <div ref={stageRef} className="home-hero__stage" aria-hidden="true">
        <Globe className="home-hero__globe" />
        <canvas ref={cageRef} className="home-hero__cage" />
      </div>

      <div className="home-hero__top wrap">
        <p className="label rv">Imagine Infinity Studio</p>
        <p className="label label--muted rv" style={{ "--d": 1 }} aria-hidden="true">
          Kolkata · 22.57° N 88.36° E
        </p>
      </div>

      <div className="home-hero__copy wrap">
        <h1 id="home-hero-title" className="home-hero__title display split" style={{ "--d": 1 }}>
          <Split>The next version of your business <span className="gold">starts here.</span></Split>
        </h1>
        <div className="home-hero__aside">
          <p className="lead rv" style={{ "--d": 2 }}>
            We make brands impossible to ignore, digital experiences impossible to forget, and business processes smarter.
          </p>
          <p className="home-hero__pillars label rv" style={{ "--d": 3 }}>
            Marketing × Website &amp; CRM × Optimisation × AI
          </p>
          <div className="home-hero__actions rv" style={{ "--d": 4 }}>
            <a className="btn" href="services.html">
              Explore What We Do <span aria-hidden="true">↗</span>
            </a>
            <a className="btn btn--quiet" href="work.html">
              View Our Work
            </a>
          </div>
        </div>
      </div>

      <TiltPrompt />
    </section>
  );
}
