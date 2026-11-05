import { useEffect, useRef } from "react";
import "./selected-work.css";
import { starPath } from "../lib/ornament.js";

// Home · Section 3 — Selected work. Art Deco × orbita.
// A mirrored gallery wall: one tall lead frame in the centre, crowned with a stepped,
// fan-topped pediment (a deco doorway), flanked by two stacked frames on each side. Above it
// a fan-crowned poster heading closed by a chevron double rule; below it a single centred
// "View All Projects" button between two double rules. A faint sunburst rises from behind
// the lead frame. The whole section sits inside a double-ruled frame with stepped corners.
//
// Only real projects from the copy are shown — no invented results. Images have not been
// supplied, so every frame is a labelled placeholder (stepped gold frame, sunburst line work,
// a caption naming what goes there).
const LEAD = {
  id: "sajawat-jewellery",
  name: "Sajawat Jewellery",
  discipline: "Creative Campaigns & Digital Content",
  media: "Sajawat Jewellery campaign footage",
  caption: "Campaign footage",
};

// Left wing (top, bottom) and right wing (top, bottom) — mirrored pairs.
const LEFT = [
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    media: "Nav Shristi brand photography",
    caption: "Photography",
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    media: "website project previews",
    caption: "Site previews",
  },
];
const RIGHT = [
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    media: "Ornate.Aura visual content",
    caption: "Visual content",
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    media: "AI agent demonstrations",
    caption: "AI demos",
  },
];

// Half sunburst: rays from the centre of a base line.
function fanRays(cx, cy, r0, r1, count) {
  let d = "";
  for (let i = 0; i <= count; i++) {
    const a = Math.PI - (Math.PI * i) / count;
    d +=
      `M${(cx + r0 * Math.cos(a)).toFixed(2)} ${(cy - r0 * Math.sin(a)).toFixed(2)}` +
      `L${(cx + r1 * Math.cos(a)).toFixed(2)} ${(cy - r1 * Math.sin(a)).toFixed(2)}`;
  }
  return d;
}

const HEAD_RAYS = fanRays(100, 60, 12, 56, 18);
const CROWN_RAYS = fanRays(120, 64, 14, 44, 14);
const MEDIA_RAYS = fanRays(60, 56, 10, 40, 12);

function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M5 11L11 5M6 5h5v5" />
    </svg>
  );
}

function ChevronRule({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 16" aria-hidden="true" focusable="false">
      <path d="M0 6H78M0 10H78M122 6H200M122 10H200" />
      <path d="M82 2L88 8L82 14M90 2L96 8L90 14M118 2L112 8L118 14M110 2L104 8L110 14" />
      <path className="selected-work__jewel" d={starPath(100, 8, 5)} />
    </svg>
  );
}

// Stepped pediment with a fan, sitting on the lead frame's top rule (double outline).
function Crown() {
  return (
    <svg className="selected-work__crown" viewBox="0 0 240 72" aria-hidden="true" focusable="false">
      <path className="selected-work__crown-ground" d="M0 72V64H28V52H60V40H180V52H212V64H240V72Z" />
      <path d="M0 71V63H27V51H59V39H181V51H213V63H240" />
      <path d="M8 71V67H33V55H65V45H175V55H207V67H232" />
      <path className="selected-work__fan" d={CROWN_RAYS} />
      <path className="selected-work__fan" d="M106 64A14 14 0 0 1 134 64" />
      <path className="selected-work__jewel" d={starPath(120, 9, 6.2)} />
    </svg>
  );
}

function Tile({ work, index, lead = false }) {
  return (
    <a className={`selected-work__tile${lead ? " selected-work__tile--lead" : ""}`} href="work.html#projects">
      <figure className="selected-work__media media-placeholder" aria-label={`Image coming soon: ${work.media}`}>
        <span className="selected-work__burst" aria-hidden="true" />
        <svg className="selected-work__media-fan" viewBox="0 0 120 60" aria-hidden="true" focusable="false">
          <path className="selected-work__fan" d={MEDIA_RAYS} />
          <path d="M50 56A10 10 0 0 1 70 56M8 58H112" />
        </svg>
        <figcaption className="selected-work__caption" aria-hidden="true">
          {work.caption} · soon
        </figcaption>
      </figure>
      <span className="selected-work__label">
        <span className="selected-work__index" aria-hidden="true">
          {String(index).padStart(2, "0")}
        </span>
        <span className="selected-work__name">{work.name}</span>
        <span className="selected-work__discipline">{work.discipline}</span>
      </span>
    </a>
  );
}

export default function SelectedWork() {
  const ref = useRef(null);

  // Content is visible by default; the hidden starting state applies only once JS has marked
  // the section as observable and motion is allowed.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="selected-work"
      data-design-node="selected-work"
      className="selected-work"
      aria-labelledby="selected-work-title"
    >
      <div className="selected-work__backdrop" aria-hidden="true">
        <span className="selected-work__sunburst" />
      </div>

      <div className="selected-work__frame" aria-hidden="true">
        <span className="selected-work__corner selected-work__corner--tl" />
        <span className="selected-work__corner selected-work__corner--tr" />
        <span className="selected-work__corner selected-work__corner--bl" />
        <span className="selected-work__corner selected-work__corner--br" />
      </div>

      <div className="selected-work__inner">
        <header className="selected-work__head">
          <svg className="selected-work__head-fan" viewBox="0 0 200 64" aria-hidden="true" focusable="false">
            <path className="selected-work__fan" d={HEAD_RAYS} />
            <path className="selected-work__fan" d="M88 60A12 12 0 0 1 112 60" />
            <path d="M0 60H200M24 63H176" />
          </svg>
          <p className="selected-work__eyebrow">Less talk. More creation.</p>
          <h2 id="selected-work-title" className="selected-work__title">
            We imagine it. We make it happen.
          </h2>
          <ChevronRule className="selected-work__rule" />
          <p className="selected-work__body">
            A selection of brands, campaigns and digital experiences brought to life by our studio.
          </p>
        </header>

        <ul className="selected-work__wall">
          <li className="selected-work__item selected-work__item--lead">
            <Crown />
            <Tile work={LEAD} index={1} lead />
          </li>
          {/* DOM order follows the numbering (01 · 02 03 · 04 05) so reading order and the
              phone stack are both sequential; the grid places each in its mirrored slot. */}
          {[0, 1].flatMap((row) => [
            <li key={LEFT[row].id} className={`selected-work__item selected-work__item--wing selected-work__item--l${row + 1}`}>
              <Tile work={LEFT[row]} index={2 + row * 2} />
            </li>,
            <li key={RIGHT[row].id} className={`selected-work__item selected-work__item--wing selected-work__item--r${row + 1}`}>
              <Tile work={RIGHT[row]} index={3 + row * 2} />
            </li>,
          ])}
        </ul>

        <div className="selected-work__foot">
          <span className="selected-work__foot-rule" aria-hidden="true" />
          <a className="selected-work__cta button" href="work.html">
            View All Projects
            <Arrow className="selected-work__arrow" />
          </a>
          <span className="selected-work__foot-rule" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
