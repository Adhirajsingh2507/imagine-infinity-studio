import { useRef } from "react";
import { PillarModel } from "../lib/pillar-models.js";
import PillarScene from "../lib/pillar-scenes.js";
import { useReveal } from "../lib/reveal.js";
import "./service-sheet.css";
import Split from "../lib/split.js";

// One pillar on the Services page as a product sheet (decisions §7), shared by svc-marketing,
// svc-website-crm, svc-optimisation and svc-ai so all four are uniform. Laptops: the pillar's
// wireframe model pinned on the left, turning through four views as the visitor scrolls the
// sheet; on the right the heading, the schematic drawing (pillar scene), the full spec list —
// every item visible, word for word — the closing line, the CTA and the next pillar. On phones
// the groups become a swipe row of cards, so the page reads as pictures and cards, not a wall
// of text (decisions §11).

export default function ServiceSheet({ id, pillar, n, name, title, intro, subtitle, groups, statement, note, action, next }) {
  const ref = useRef(null);
  useReveal(ref, 0.05);

  return (
    <section ref={ref} id={id} data-design-node={id} className="sheet wipe" aria-labelledby={`${id}-title`}>
      <div className="sheet__visual">
        <div className="sheet__sticky">
          <PillarModel pillar={pillar} track={ref} className="sheet__model mask" />
        </div>
      </div>

      <div className="sheet__body">
        <header className="sheet__head">
          <p className="label rv">
            {n} — {name}
          </p>
          <h2 id={`${id}-title`} className="sheet__title title split" style={{ "--d": 1 }}>
            <Split>{title}</Split>
          </h2>
          <p className="lead rv" style={{ "--d": 2 }}>
            {intro}
          </p>
        </header>

        <PillarScene pillar={pillar} className="sheet__scene rv" />

        <div className="sheet__spec">
          <h3 className="sheet__subtitle label">
            {subtitle}
            <span className="sheet__swipe" aria-hidden="true">
              Swipe →
            </span>
          </h3>
          {/* Phones: one card per group in a swipe row (every item still on its card). */}
          <ol className="sheet__groups" tabIndex={0} aria-label={`${name}: ${subtitle}`}>
            {groups.map((g, i) => (
              <li key={g.title} className="sheet__group rv">
                <p className="sheet__index" aria-hidden="true">
                  {n}.{i + 1}
                </p>
                <div>
                  <h4 className="sheet__group-title">
                    {g.short ? (
                      <>
                        <span className="gold">{g.short}</span> <span className="sheet__dash">—</span> {g.title}
                      </>
                    ) : (
                      g.title
                    )}
                  </h4>
                  {g.body ? (
                    <p className="sheet__group-body">{g.body}</p>
                  ) : (
                    <ul className="sheet__items">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <footer className="sheet__close rv">
          <p className="sheet__statement">{statement}</p>
          {note && <p className="sheet__note">{note}</p>}
          <div className="sheet__actions">
            <a className="btn" href="contact.html">
              {action} <span aria-hidden="true">↗</span>
            </a>
            {next && (
              <a className="link" href={`#${next.id}`}>
                <span className="visually-hidden">Next pillar: </span>
                {next.name} <span aria-hidden="true">↓</span>
              </a>
            )}
          </div>
        </footer>
      </div>
    </section>
  );
}
