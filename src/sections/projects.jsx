import { useCallback, useEffect, useId, useRef, useState } from "react";
import "./projects.css";
import { starPath } from "../lib/ornament.js";

// Work · Projects — visual-first redesign (content/decisions.md §1d, batch 3).
// One stepped, double-ruled frame for the section (the only frame); a half sunburst crowning the
// heading (the only sunburst), closed by a chevron double rule. Under it the project format from
// the copy ("Every case study shows" + the four headings) and the category filters, on the axis.
// The visual is a mirrored gallery of the five project plates with the **same identity as the
// home work wall** (selected-work): Anton monogram SJ / NS / OA / WEB / AI, its category motif,
// the aspect ratio of its future image and the "Image coming soon: …" label. On laptops the
// plates stand as a skyline — outer · inner · lead · inner · outer — stepping up to Sajawat
// Jewellery in the centre; every filtered subset keeps the lead (or the lone plate) on the axis.
// Phones: a horizontal swipe row (native scroll-snap) with visible previous/next controls.
//
// Choosing a plate opens an in-page panel (native <dialog>, no new pages): project name,
// category, the four case-study headings and "Case study coming soon" — no invented detail.
// Esc or the Close button closes it, and focus returns to the plate that opened it.
// Copy: content/site-copy.md (Page 03 — Our Work), word for word.

const n = (v) => +v.toFixed(2);

const FILTERS = [
  { id: "all", label: "All" },
  { id: "marketing", label: "Marketing" },
  { id: "website-crm", label: "Website & CRM" },
  { id: "optimisation", label: "Optimisation" },
  { id: "ai", label: "AI" },
];

const PILLAR_LABEL = Object.fromEntries(FILTERS.map((f) => [f.id, f.label]));

// The project format, exactly as in the copy.
const FORMAT = [
  { title: "The Challenge", note: "what the business needed" },
  { title: "Our Approach", note: "the thinking" },
  { title: "The Execution", note: "the creative, marketing or technology delivered" },
  { title: "The Outcome", note: "verified results, where available" },
];

const NUMERALS = ["I", "II", "III", "IV"];

// Category motifs — the same line drawings as the home work wall (thin gold line, symmetrical).
const MOTIFS = {
  gem: (
    <>
      <path d="M12 18 L19 9 H29 L36 18 L24 40 Z" />
      <path d="M12 18 H36 M19 9 L21 18 L24 40 M29 9 L27 18 L24 40" />
    </>
  ),
  book: (
    <>
      <path d="M24 14 C18 10 11 10 6 12 V37 C11 35 18 35 24 39 C30 35 37 35 42 37 V12 C37 10 30 10 24 14 Z" />
      <path d="M24 14 V39 M11 18 H19 M11 23 H19 M29 18 H37 M29 23 H37" />
    </>
  ),
  arch: (
    <>
      <path d="M9 40 V25 A15 15 0 0 1 39 25 V40 M16 40 V27 A8 8 0 0 1 32 27 V40 M5 40 H43" />
      <path className="projects__jewel" d={starPath(24, 31, 4)} />
    </>
  ),
  window: (
    <>
      <path d="M6 11 H42 V37 H6 Z M6 17 H42" />
      <path d="M20 22 L15 27 L20 32 M28 22 L33 27 L28 32" />
    </>
  ),
  network: (
    <>
      <path d="M24 9 L9 29 L24 40 L39 29 Z M24 9 V40 M9 29 H39" />
      <path
        className="projects__jewel"
        d={`${starPath(24, 9, 4)} ${starPath(9, 29, 4)} ${starPath(39, 29, 4)} ${starPath(24, 40, 4)}`}
      />
    </>
  ),
};

// Copy order (01–05). `slot` places each plate in the mirrored skyline; mirrored pairs share an
// aspect ratio. Identity (monogram, motif, ratio, media label) matches selected-work.
const PROJECTS = [
  {
    id: "sajawat-jewellery",
    name: "Sajawat Jewellery",
    discipline: "Creative Campaigns & Digital Content",
    pillar: "marketing",
    media: "Sajawat Jewellery campaign footage",
    monogram: "SJ",
    motif: "gem",
    ratio: "4 / 5",
    rn: 0.8,
    ratioLabel: "4:5",
    slot: "lead",
  },
  {
    id: "nav-shristi",
    name: "Nav Shristi",
    discipline: "Brand Storytelling & Social Media",
    pillar: "marketing",
    media: "Nav Shristi brand photography and social content",
    monogram: "NS",
    motif: "book",
    ratio: "1 / 1",
    rn: 1,
    ratioLabel: "1:1",
    slot: "inner-l",
  },
  {
    id: "ornate-aura",
    name: "Ornate.Aura",
    discipline: "Visual Content & Brand Presentation",
    pillar: "marketing",
    media: "Ornate.Aura visual content",
    monogram: "OA",
    motif: "arch",
    ratio: "1 / 1",
    rn: 1,
    ratioLabel: "1:1",
    slot: "inner-r",
  },
  {
    id: "website-projects",
    name: "Selected Website Projects",
    discipline: "Design & Development",
    pillar: "website-crm",
    media: "website project previews",
    monogram: "WEB",
    motif: "window",
    ratio: "16 / 10",
    rn: 1.6,
    ratioLabel: "16:10",
    slot: "outer-l",
  },
  {
    id: "ai-automation",
    name: "AI & Automation Projects",
    discipline: "Working Demonstrations",
    pillar: "ai",
    media: "AI agent and automation demonstrations",
    monogram: "AI",
    motif: "network",
    ratio: "16 / 10",
    rn: 1.6,
    ratioLabel: "16:10",
    slot: "outer-r",
  },
];

// Skyline order, left to right: the lead stands in the centre of any subset.
const SLOT_ORDER = ["outer-l", "inner-l", "lead", "inner-r", "outer-r"];
const bySlot = (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot);

// The heading's crown: a half sunburst drawn in from the centre (the section's only sunburst).
function Sunburst() {
  const rays = Array.from({ length: 13 }, (_, i) => i * 15);
  return (
    <svg className="projects__sunburst" viewBox="0 0 200 104" aria-hidden="true" focusable="false">
      <path className="projects__draw" d="M 76 100 A 24 24 0 0 1 124 100" pathLength="1" />
      <path className="projects__draw" d="M 82 100 A 18 18 0 0 1 118 100" pathLength="1" />
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r2 = i % 2 === 0 ? 96 : 70;
        return (
          <line
            key={deg}
            className="projects__draw projects__ray"
            style={{ "--i": Math.abs(i - 6) }}
            x1={n(100 + 30 * Math.cos(a))}
            y1={n(100 - 30 * Math.sin(a))}
            x2={n(100 + r2 * Math.cos(a))}
            y2={n(100 - r2 * Math.sin(a))}
            pathLength="1"
          />
        );
      })}
      <path className="projects__jewel" d={starPath(100, 100, 8)} />
    </svg>
  );
}

// Chevron double rule, drawn out from the centre.
function ChevronRule({ className = "projects__rule" }) {
  return (
    <svg className={className} viewBox="0 0 240 16" aria-hidden="true" focusable="false">
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path className="projects__draw" d={`M ${120 + dir * 30} 6 H ${120 + dir * 120}`} pathLength="1" />
          <path className="projects__draw" d={`M ${120 + dir * 30} 10 H ${120 + dir * 120}`} pathLength="1" />
          <path
            d={`M ${120 + dir * 26} 2 L ${120 + dir * 20} 8 L ${120 + dir * 26} 14 M ${120 + dir * 18} 2 L ${120 + dir * 12} 8 L ${120 + dir * 18} 14`}
          />
        </g>
      ))}
      <path className="projects__jewel" d={starPath(120, 8, 5)} />
    </svg>
  );
}

// A plate's stepped top: a single gold rule that steps up twice to the centre.
function SteppedTop() {
  return (
    <svg className="projects__top" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M 0 19 H 64 V 12 H 88 V 5 H 152 V 12 H 176 V 19 H 240" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Arrow({ className, d }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

// The image placeholder, shared by the plate and the panel.
function Media({ project, className = "" }) {
  return (
    <figure
      className={`projects__media media-placeholder ${className}`}
      style={{ "--ratio": project.ratio, "--rn": project.rn }}
      aria-label={`Image coming soon: ${project.media}`}
    >
      <svg className="projects__motif" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        {MOTIFS[project.motif]}
      </svg>
      <span className="projects__monogram" aria-hidden="true">
        {project.monogram}
      </span>
      <figcaption className="projects__caption" aria-hidden="true">
        Image coming soon · {project.ratioLabel}
      </figcaption>
    </figure>
  );
}

function Plate({ project, uid, onOpen }) {
  const index = String(PROJECTS.indexOf(project) + 1).padStart(2, "0");
  return (
    <article className="projects__plate" aria-labelledby={`${uid}-${project.id}`}>
      <SteppedTop />
      <Media project={project} />
      <p className="projects__meta">
        <span className="projects__index" aria-hidden="true">
          {index}
        </span>
        <span className="projects__pillar">{PILLAR_LABEL[project.pillar]}</span>
      </p>
      <h3 className="projects__name">
        <button
          id={`${uid}-${project.id}`}
          type="button"
          className="projects__open"
          aria-haspopup="dialog"
          aria-controls={`${uid}-panel`}
          onClick={(e) => onOpen(project, e.currentTarget)}
        >
          {project.name}
        </button>
      </h3>
      <p className="projects__discipline">{project.discipline}</p>
      <p className="projects__soon">Case study coming soon</p>
    </article>
  );
}

function stillOnly() {
  try {
    if (navigator.webdriver === true) return true;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function Projects() {
  const ref = useRef(null);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const uid = useId();
  const [filter, setFilter] = useState("all");
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(null);

  const visible = PROJECTS.filter((p) => filter === "all" || p.pillar === filter).sort(bySlot);
  const status =
    filter === "all"
      ? `Showing all ${visible.length} projects.`
      : visible.length
        ? `Showing ${visible.length} ${PILLAR_LABEL[filter]} project${visible.length === 1 ? "" : "s"}.`
        : `No ${PILLAR_LABEL[filter]} projects to show yet.`;

  // Stately reveal, once. Content is visible by default: the hidden starting state applies only
  // after JS arms it (never under reduced motion or automated renderers).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || stillOnly()) return undefined;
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

  // Phone swipe row: track the plate nearest the row's centre.
  const update = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const mid = list.scrollLeft + list.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(list.children).forEach((item, i) => {
      const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setCurrent(best);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      list.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [update]);

  // A new filter starts the swipe row at its centre plate (the lead, where there is one).
  useEffect(() => {
    const list = listRef.current;
    const count = list?.children.length ?? 0;
    if (!list || !count) return;
    const mid = Math.floor((count - 1) / 2);
    const item = list.children[mid];
    if (list.scrollWidth > list.clientWidth + 1 && item) {
      list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    }
    update();
  }, [filter, update]);

  const go = useCallback((i) => {
    const list = listRef.current;
    const item = list?.children[i];
    if (!item) return;
    const left = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTo({ left, behavior: stillOnly() ? "auto" : "smooth" });
  }, []);

  // The in-page case-study panel.
  const openPanel = useCallback((project, opener) => {
    openerRef.current = opener;
    setOpen(project);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
  }, [open]);

  const closePanel = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      if (typeof dialog.close === "function") dialog.close();
      else {
        dialog.removeAttribute("open");
        dialog.dispatchEvent(new Event("close"));
      }
    }
  }, []);

  // Esc (native `cancel`) and the Close button both end here: clear, then return focus.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const onClose = () => {
      setOpen(null);
      const opener = openerRef.current;
      if (opener && opener.isConnected) opener.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  // A click on the backdrop (outside the panel's box) closes it too.
  const onDialogClick = (e) => {
    if (e.target === dialogRef.current) closePanel();
  };

  const last = visible.length - 1;
  const openIndex = open ? String(PROJECTS.indexOf(open) + 1).padStart(2, "0") : "";

  return (
    <section
      ref={ref}
      id="projects"
      data-design-node="projects"
      className="projects"
      aria-labelledby="projects-title"
    >
      <div className="projects__frame" aria-hidden="true">
        <span className="projects__step projects__step--tl" />
        <span className="projects__step projects__step--tr" />
        <span className="projects__step projects__step--bl" />
        <span className="projects__step projects__step--br" />
        <span className="projects__keystone projects__keystone--top" />
        <span className="projects__keystone projects__keystone--bottom" />
      </div>

      <div className="projects__inner">
        <header className="projects__head">
          <Sunburst />
          <h2 id="projects-title" className="projects__title">
            <span className="projects__key">Projects</span>
          </h2>
          <ChevronRule />
          <p className="projects__format-lead">Every case study shows</p>
          <ol className="projects__format">
            {FORMAT.map((f, i) => (
              <li key={f.title} className="projects__format-step">
                <span className="projects__format-index" aria-hidden="true">
                  {NUMERALS[i]}
                </span>
                <span className="projects__format-title">{f.title}</span>
                <span className="projects__format-note">{f.note}</span>
              </li>
            ))}
          </ol>
        </header>

        <div className="projects__controls">
          <div className="projects__filters" role="group" aria-label="Filter projects by pillar">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="projects__filter"
                aria-pressed={filter === f.id}
                aria-controls={`${uid}-list`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="projects__status" role="status" aria-live="polite">
            {status}
          </p>
        </div>

        <div className="projects__stage">
          <ul
            ref={listRef}
            id={`${uid}-list`}
            className="projects__list"
            data-count={visible.length}
            aria-label="Projects"
            key={filter}
          >
            {visible.map((p, i) => (
              <li
                key={p.id}
                className={`projects__item projects__item--${p.slot}`}
                aria-current={visible.length > 1 && current === i ? "true" : undefined}
              >
                <Plate project={p} uid={uid} onOpen={openPanel} />
              </li>
            ))}
            {!visible.length && (
              <li className="projects__empty">
                <p>{PILLAR_LABEL[filter]} case studies are coming soon.</p>
              </li>
            )}
          </ul>

          {visible.length > 1 && (
            <div className="projects__swipe">
              <button
                type="button"
                className="projects__nav"
                onClick={() => go(Math.max(0, current - 1))}
                aria-label="Previous project"
                aria-disabled={current === 0 ? "true" : undefined}
              >
                <Arrow d="M10 3L5 8l5 5" />
              </button>
              <p className="projects__count" aria-live="polite">
                <span className="projects__count-now">{String(current + 1).padStart(2, "0")}</span>
                <span aria-hidden="true"> / </span>
                <span className="projects__sr"> of </span>
                {String(visible.length).padStart(2, "0")}
              </p>
              <button
                type="button"
                className="projects__nav"
                onClick={() => go(Math.min(last, current + 1))}
                aria-label="Next project"
                aria-disabled={current === last ? "true" : undefined}
              >
                <Arrow d="M6 3l5 5-5 5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id={`${uid}-panel`}
        className="projects__panel"
        aria-labelledby={`${uid}-panel-title`}
        onClick={onDialogClick}
      >
        {open && (
          <div className="projects__panel-box">
            <span className="projects__panel-step projects__panel-step--tl" aria-hidden="true" />
            <span className="projects__panel-step projects__panel-step--tr" aria-hidden="true" />
            <span className="projects__panel-step projects__panel-step--bl" aria-hidden="true" />
            <span className="projects__panel-step projects__panel-step--br" aria-hidden="true" />

            <div className="projects__panel-visual">
              <Media project={open} className="projects__media--panel" />
            </div>

            <div className="projects__panel-body">
              <p className="projects__meta">
                <span className="projects__index" aria-hidden="true">
                  {openIndex}
                </span>
                <span className="projects__pillar">{PILLAR_LABEL[open.pillar]}</span>
              </p>
              <h2 id={`${uid}-panel-title`} className="projects__panel-title">
                {open.name}
              </h2>
              <p className="projects__panel-category">{open.discipline}</p>
              <ChevronRule className="projects__rule projects__rule--panel" />
              <ol className="projects__chapters">
                {FORMAT.map((f, i) => (
                  <li key={f.title} className="projects__chapter">
                    <span className="projects__format-index" aria-hidden="true">
                      {NUMERALS[i]}
                    </span>
                    <h3 className="projects__chapter-title">{f.title}</h3>
                  </li>
                ))}
              </ol>
              <p className="projects__soon projects__soon--panel">Case study coming soon</p>
              <button type="button" className="projects__close" onClick={closePanel}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
