import { useEffect, useRef, useState } from "react";
import { createGlobeRenderer } from "../lib/globe/renderer.js";
import "./globe.css";

// The home hero's centrepiece: a spinning, ray-marched planet tinted to the Art Deco palette —
// midnight oceans, emerald land, gold city lights and a gold/champagne atmosphere rim. Purely decorative (aria-hidden); the hero owns the
// words. The canvas is screen-blended, so its black ground disappears and only the light shows.
//
// Loop rules: DPR capped at 2, planet pass at reduced scale on small screens, paused when
// off-screen or the tab is hidden, a single still frame under prefers-reduced-motion, and a
// static CSS gradient planet when WebGL2 is unavailable.

const SPIN_PERIOD_S = 90; // one revolution every 90 s — drifting, never busy
const CLOUD_PERIOD_S = 240;
const PARALLAX = 0.1; // max pointer tilt, radians
const START_SPIN = 2.2; // a pleasant continent faces the camera on the first frame

export default function Globe({ className = "" }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("pending"); // pending | webgl | fallback

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;

    const renderer = createGlobeRenderer(canvas);
    if (!renderer) {
      setMode("fallback");
      return undefined;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let visible = true;
    let raf = 0;
    let last = 0;
    let elapsed = 0; // seconds of animation actually shown (pauses don't jump the spin)
    const tilt = { x: 0, y: 0 };
    const tiltTarget = { x: 0, y: 0 };
    let lost = false;

    const frameState = () => ({
      spin: START_SPIN + (elapsed / SPIN_PERIOD_S) * Math.PI * 2,
      cloud: (elapsed / CLOUD_PERIOD_S) * Math.PI * 2,
      tilt,
    });

    const draw = () => {
      if (!lost) renderer.render(frameState());
    };

    const tick = (now) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      elapsed += dt;
      // ease the parallax towards the pointer (frame-rate independent)
      const k = 1 - Math.exp(-dt * 2.5);
      tilt.x += (tiltTarget.x - tilt.x) * k;
      tilt.y += (tiltTarget.y - tilt.y) * k;
      draw();
      schedule();
    };

    const running = () => !reduced && visible && !lost && document.visibilityState === "visible";
    function schedule() {
      if (!raf && running()) raf = requestAnimationFrame(tick);
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const update = () => {
      if (running()) schedule();
      else {
        stop();
        draw(); // keep a correct still frame (reduced motion, or after a resize while paused)
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // small screens: render the ray-cast at reduced scale, upsampled by the composite
      const scale = rect.width < 560 ? 0.6 : rect.width < 900 ? 0.8 : 1;
      renderer.resize(rect.width * dpr, rect.height * dpr, scale);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { rootMargin: "120px" },
    );
    io.observe(root);

    const onPointer = (e) => {
      if (reduced || e.pointerType === "touch") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      tiltTarget.y = nx * PARALLAX;
      tiltTarget.x = ny * PARALLAX * 0.6;
    };
    const onMotion = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        tilt.x = tilt.y = tiltTarget.x = tiltTarget.y = 0;
      }
      update();
    };
    const onLost = (e) => {
      e.preventDefault();
      lost = true;
      stop();
      setMode("fallback");
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", update);
    motionQuery.addEventListener("change", onMotion);
    canvas.addEventListener("webglcontextlost", onLost);

    setMode("webgl");
    update();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", update);
      motionQuery.removeEventListener("change", onMotion);
      canvas.removeEventListener("webglcontextlost", onLost);
      if (!lost) renderer.destroy();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      id="globe"
      data-design-node="globe"
      className={`globe globe--${mode} ${className}`.trim()}
      aria-hidden="true"
    >
      <span className="globe__halo" />
      <span className="globe__shade" />
      <canvas ref={canvasRef} className="globe__canvas" aria-hidden="true" />
      <span className="globe__fallback" />
    </div>
  );
}
