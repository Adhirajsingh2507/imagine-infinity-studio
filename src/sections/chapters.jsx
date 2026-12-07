import { useEffect, useId, useRef, useState } from "react";
import "./chapters.css";

// Chapter navigation (decisions §8–9): a small readout — the current chapter's number and name
// and a line filling with the page's scroll — fixed bottom-left on laptops and as a pill in the
// thumb zone on phones. Tap it for the list of chapters (plain anchors); on a phone, dragging
// across the pill scrubs from chapter to chapter like a film reel. It steps aside over the
// Earth film (which has its own stage readout), while a form field has focus, and at the footer.
// chapters = [{ id, label }] in page order; labels are short names for the page's sections.

export default function Chapters({ chapters }) {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const barRef = useRef(null);
  const boxRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    let raf = 0;
    let lastY = scrollY;
    const tick = () => {
      // phones: the pill gets out of the way while reading down, returns on the way back up
      const dy = scrollY - lastY;
      if (Math.abs(dy) > 6) {
        boxRef.current?.toggleAttribute("data-down", dy > 0 && scrollY > 120);
        lastY = scrollY;
      }
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      barRef.current?.style.setProperty("--p", (max > 0 ? scrollY / max : 0).toFixed(4));
      // the chapter whose top has passed 40% of the viewport
      let k = 0;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) k = i;
      });
      setCurrent(k);
      // out of the way once the footer comes up
      const foot = document.getElementById("footer");
      boxRef.current?.toggleAttribute("data-away", !!foot && foot.getBoundingClientRect().top < innerHeight * 0.92);
      boxRef.current?.toggleAttribute("data-film", chapters[k]?.id === "earth-film");
      boxRef.current?.toggleAttribute("data-top", scrollY < innerHeight * 0.5);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [chapters]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const two = (i) => String(i + 1).padStart(2, "0");

  // Scrub: a horizontal drag across the pill picks the chapter under the thumb; release goes there.
  const drag = useRef(null);
  const onPointerDown = (e) => {
    if (e.pointerType !== "touch") return;
    drag.current = { x: e.clientX, moved: false, k: current };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 12) return;
    d.moved = true;
    const r = e.currentTarget.getBoundingClientRect();
    d.k = Math.max(0, Math.min(chapters.length - 1, Math.floor(((e.clientX - r.left) / r.width) * chapters.length)));
    setCurrent(d.k);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    document.getElementById(chapters[d.k].id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav ref={boxRef} id="chapters" data-design-node="chapters" className={`chapters${open ? " chapters--open" : ""}`} aria-label="Page chapters">
      <ol id={listId} className="chapters__list" hidden={!open}>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={i === current ? "true" : undefined} onClick={() => setOpen(false)}>
              <span className="chapters__n">{two(i)}</span>
              {c.label}
            </a>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="chapters__now"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => !drag.current?.moved && setOpen((v) => !v)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      >
        <span className="chapters__n">
          {two(current)} / {two(chapters.length - 1)}
        </span>
        <span className="chapters__name">{chapters[current]?.label}</span>
        <span ref={barRef} className="chapters__bar" aria-hidden="true" />
        <span className="visually-hidden">— show all chapters</span>
      </button>
    </nav>
  );
}
