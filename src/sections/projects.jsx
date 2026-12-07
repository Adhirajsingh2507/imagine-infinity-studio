import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FILTERS, FORMAT, PILLAR_LABEL, PROJECTS, ProjectPlate, indexOf } from "../lib/projects.js";
import { useReveal } from "../lib/reveal.js";
import "./projects.css";
import Split from "../lib/split.js";

// Work · the catalogue (decisions §7): the case-study format, pillar filters, and the five
// projects as an editorial grid of plates. Choosing one opens an in-page panel (native
// <dialog>): name, category, the four headings and "Case study coming soon" — no invented
// detail. Esc or Close closes it; focus returns to the plate.

export default function Projects() {
  const ref = useRef(null);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const uid = useId();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  useReveal(ref, 0.05);

  const visible = PROJECTS.filter((p) => filter === "all" || p.pillar === filter);
  const status =
    filter === "all"
      ? `Showing all ${visible.length} projects.`
      : visible.length
        ? `Showing ${visible.length} ${PILLAR_LABEL[filter]} project${visible.length === 1 ? "" : "s"}.`
        : `No ${PILLAR_LABEL[filter]} projects to show yet.`;

  const openPanel = useCallback((project, opener) => {
    openerRef.current = opener;
    setOpen(project);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
  }, [open]);

  const closePanel = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      dialog.dispatchEvent(new Event("close"));
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const onClose = () => {
      setOpen(null);
      const opener = openerRef.current;
      if (opener?.isConnected) opener.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  return (
    <section ref={ref} id="projects" data-design-node="projects" className="projects wipe" aria-labelledby="projects-title">
      <div className="wrap">
        <header className="projects__head">
          <h2 id="projects-title" className="title split">
            <Split><span className="gold">Projects</span></Split>
          </h2>
          <div className="projects__format rv" style={{ "--d": 1 }}>
            <p className="label label--muted">Every case study shows</p>
            <ol>
              {FORMAT.map((f, i) => (
                <li key={f.title}>
                  <span className="label">0{i + 1}</span>
                  <span className="projects__format-title">{f.title}</span>
                  <span className="projects__format-note">{f.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </header>

        <div className="projects__controls rv" style={{ "--d": 2 }}>
          <div className="projects__filters" role="group" aria-label="Filter projects by pillar">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className="projects__filter" aria-pressed={filter === f.id} aria-controls={`${uid}-list`} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="projects__status label label--muted" role="status" aria-live="polite">
            {status}
          </p>
        </div>

        <ul id={`${uid}-list`} className="projects__grid" aria-label="Projects" key={filter}>
          {visible.map((p) => (
            <li key={p.id} className={`projects__item projects__item--${p.id}`}>
              <article className="projects__card" aria-labelledby={`${uid}-${p.id}`} data-cursor="Explore">
                <ProjectPlate project={p} className="mask" />
                <p className="projects__meta label">
                  {indexOf(p)} — {PILLAR_LABEL[p.pillar]}
                </p>
                <h3 className="projects__name">
                  <button id={`${uid}-${p.id}`} type="button" className="projects__open" aria-haspopup="dialog" aria-controls={`${uid}-panel`} onClick={(e) => openPanel(p, e.currentTarget)}>
                    {p.name} <span className="projects__arrow" aria-hidden="true">↗</span>
                  </button>
                </h3>
                <p className="projects__disc">{p.discipline}</p>
                <p className="projects__soon label label--muted">Case study coming soon</p>
              </article>
            </li>
          ))}
          {!visible.length && (
            <li className="projects__empty">
              <p>{PILLAR_LABEL[filter]} case studies are coming soon.</p>
            </li>
          )}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        id={`${uid}-panel`}
        className="projects__panel"
        aria-labelledby={`${uid}-panel-title`}
        onClick={(e) => {
          if (e.target === dialogRef.current) closePanel();
        }}
      >
        {open && (
          <div className="projects__panel-box">
            <ProjectPlate project={open} className="projects__panel-plate" />
            <div className="projects__panel-body">
              <p className="label">
                {indexOf(open)} — {PILLAR_LABEL[open.pillar]}
              </p>
              <h2 id={`${uid}-panel-title`} className="projects__panel-title">
                {open.name}
              </h2>
              <p className="projects__disc">{open.discipline}</p>
              <ol className="projects__chapters">
                {FORMAT.map((f, i) => (
                  <li key={f.title}>
                    <span className="label">0{i + 1}</span>
                    <h3 className="projects__chapter-title">{f.title}</h3>
                  </li>
                ))}
              </ol>
              <p className="projects__soon label">Case study coming soon</p>
              <button type="button" className="btn btn--quiet projects__close" onClick={closePanel}>
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
