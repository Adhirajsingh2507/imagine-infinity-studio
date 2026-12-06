import { useEffect, useRef } from "react";
import { useReveal } from "../lib/reveal.js";
import { prefersStill, progressOf } from "../lib/wire3d.js";
import "./difference.css";
import Split from "../lib/split.js";

// Home · The Difference as a technical drawing (decisions §7): the expected curve, dashed, and
// the studio's line, which follows it and then rises beyond it — drawn by the scroll. The three
// marks on the line are the section's own words: creative execution, digital engineering,
// intelligent automation.

const CURVE = "M 40 330 C 260 330, 380 300, 520 200 S 760 70, 960 60";
const BEYOND = "M 40 330 C 260 330, 380 300, 520 200 C 600 145, 660 110, 720 70 C 780 30, 860 0, 960 -20";
const MARKS = [
  { x: 300, y: 318, text: "Creative execution" },
  { x: 520, y: 200, text: "Digital engineering" },
  { x: 720, y: 70, text: "Intelligent automation" },
];

export default function Difference() {
  const ref = useRef(null);
  const svgRef = useRef(null);
  useReveal(ref);

  useEffect(() => {
    const sec = ref.current;
    const svg = svgRef.current;
    if (!sec || !svg) return undefined;
    if (prefersStill()) {
      svg.style.setProperty("--p", "1");
      return undefined;
    }
    let raf = 0;
    const tick = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, (progressOf(sec) - 0.15) / 0.45));
      svg.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} id="difference" data-design-node="difference" className="difference" aria-labelledby="difference-title">
      <header className="difference__head wrap">
        <p className="label rv">Not built to follow the curve.</p>
        <h2 id="difference-title" className="title split" style={{ "--d": 1 }}>
          <Split>Built to move <span className="gold">beyond it.</span></Split>
        </h2>
      </header>

      <figure className="difference__fig wrap rv" style={{ "--d": 2 }}>
        <svg ref={svgRef} className="difference__svg" viewBox="0 -60 1000 440" role="img" aria-label="Drawing: a dashed curve, and a gold line that follows it and then rises beyond it, passing creative execution, digital engineering and intelligent automation.">
          <g className="difference__grid">
            {Array.from({ length: 11 }, (_, i) => (
              <path key={`v${i}`} d={`M ${40 + i * 92} -40 V 360`} />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <path key={`h${i}`} d={`M 40 ${360 - i * 100} H 960`} />
            ))}
          </g>
          <path className="difference__axis" d="M 40 -40 V 360 H 980" />
          <path className="difference__curve" d={CURVE} />
          <path className="difference__beyond" d={BEYOND} pathLength="1" />
          {MARKS.map((m, i) => (
            <g key={m.text} className="difference__mark" style={{ "--at": (i + 1) / 4 }}>
              <path d={`M ${m.x} ${m.y} V ${m.y + 40 + i * 6}`} />
              <rect x={m.x - 4} y={m.y - 4} width="8" height="8" />
              <text x={m.x + 10} y={m.y + 40 + i * 6}>
                <tspan className="difference__n">0{i + 1}</tspan>
                <tspan className="difference__t"> {m.text}</tspan>
              </text>
            </g>
          ))}
        </svg>
        <ol className="difference__legend" aria-hidden="true">
          {MARKS.map((m) => (
            <li key={m.text}>{m.text}</li>
          ))}
        </ol>
        <figcaption className="difference__cap label label--muted" aria-hidden="true">
          <span>Fig. 05 — The curve</span>
          <span>– – – expected · —— beyond</span>
        </figcaption>
      </figure>

      <div className="difference__text wrap">
        <p className="lead rv" style={{ "--d": 3 }}>
          We bring creative execution, digital engineering and intelligent automation together under one roof.
        </p>
        <p className="body rv" style={{ "--d": 4 }}>
          No disconnected efforts. No unnecessary complexity. Just ideas and systems built around what your business needs next.
        </p>
      </div>
    </section>
  );
}
