import { useEffect, useRef } from "react";
import { prefersStill } from "../lib/wire3d.js";
import "./cursor.css";

// Custom cursor (decisions §8), mouse only: a small gold ring that trails the pointer. Over a link
// or button it grows; over anything marked data-cursor="Explore" (cards) or "Scroll" (the film) it
// becomes a disc carrying that word; it pinches on click. Off on touch screens, under reduced
// motion and for automation; over text fields the normal cursor returns. Buttons (.btn) are
// magnetic: they lean a little towards the pointer and settle back when it leaves.

export default function Cursor() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const root = document.documentElement;
    const label = el.firstElementChild;
    let x = -100, y = -100, cx = x, cy = y, raf = 0, seen = false;
    let magnet = null;
    const release = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };

    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!seen) {
        seen = true;
        cx = x;
        cy = y;
        root.classList.add("has-cursor");
      }
      if (!raf) raf = requestAnimationFrame(loop);
      const btn = e.target instanceof Element ? e.target.closest(".btn") : null;
      if (btn !== magnet) release();
      if (btn) {
        magnet = btn;
        const r = btn.getBoundingClientRect();
        const lean = (d, max) => Math.max(-max, Math.min(max, d * 0.2)).toFixed(1);
        btn.style.translate = `${lean(x - r.left - r.width / 2, 8)}px ${lean(y - r.top - r.height / 2, 5)}px`;
      }
    };
    const onOver = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const field = t?.closest("input, textarea, select, [contenteditable]");
      const word = t?.closest("[data-cursor]")?.getAttribute("data-cursor");
      const link = t?.closest("a, button, [role='button'], label");
      el.dataset.state = field ? "hidden" : word ? "word" : link ? "link" : "";
      label.textContent = field ? "" : word || "";
    };
    const onDown = () => el.classList.add("cursor--down");
    const onUp = () => el.classList.remove("cursor--down");
    const onLeave = () => (el.dataset.state = "hidden");

    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      release();
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} id="cursor" data-design-node="cursor" className="cursor" aria-hidden="true">
      <span className="cursor__label" />
    </div>
  );
}
