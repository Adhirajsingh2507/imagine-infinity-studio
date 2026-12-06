// Stately reveal: a section's `.rv` children rise and fade in (staggered by --d) the first time
// the section comes on screen. Nothing hides under reduced motion or for automated renderers.
import { useEffect } from "react";
import { prefersStill } from "./wire3d.js";

export function useReveal(ref, threshold = 0.15) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill() || typeof IntersectionObserver === "undefined") return undefined;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
}
