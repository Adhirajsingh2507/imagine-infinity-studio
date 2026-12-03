// The four pillar scenes (content/decisions.md §1d): animated gold line-art illustrations, one
// per pillar, in ONE shared module so all four share the same frame, stroke, timing and motion
// (uniform treatment, §1). Used by the home pillars and, larger, by the Services sections.
//
//   Marketing     — a film strip advances and an aperture opens.
//   Website & CRM — desktop, tablet and phone frames assemble; a CRM card moves along a pipeline.
//   Optimisation  — a search bar sends paths that connect a discovery network.
//   AI            — agent nodes pass a message along a workflow.
//
// Each carries a small two-line caption ("Illustration" / subject) saying it is an illustration (no real system, no results or
// numbers). Every composition mirrors about the vertical axis. Motion starts when the scene is
// visible (IntersectionObserver) and pauses off screen; under prefers-reduced-motion — and for
// automated renderers — the scene shows its final frame only (the CSS default state).
//
// Plain .js (no JSX) so it can be imported from anywhere: elements are built with createElement.

import { createElement as h, useEffect, useId, useRef } from "react";
import { starPath } from "./ornament.js";
import "./pillar-scenes.css";

const n = (v) => +v.toFixed(2);
const W = 320;
const H = 200;
const CX = W / 2;

export const PILLAR_SCENES = {
  marketing: {
    label: "Illustration: a film strip advancing beneath a camera aperture that opens",
    caption: "Film & aperture",
  },
  "website-crm": {
    label: "Illustration: desktop, tablet and phone frames assembling, with a CRM card moving along a pipeline",
    caption: "CRM pipeline",
  },
  optimisation: {
    label: "Illustration: a search bar sending paths that connect a network of discovery",
    caption: "Discovery network",
  },
  ai: {
    label: "Illustration: agent nodes passing a message along a workflow",
    caption: "Agent workflow",
  },
};

// ---- shared pieces -----------------------------------------------------------------------

// Line drawn in from its start (stroke-dashoffset) during the scene's intro.
const draw = (d, cls = "", style, key) =>
  h("path", { key, d, pathLength: 1, className: `ps__draw ${cls}`.trim(), style });

// The common frame: four target brackets (orbita) and a double ground rule, mirrored.
function Frame() {
  const b = 14;
  const m = 6;
  const corners = [
    `M ${m} ${m + b} V ${m} H ${m + b}`,
    `M ${W - m - b} ${m} H ${W - m} V ${m + b}`,
    `M ${m} ${H - m - b} V ${H - m} H ${m + b}`,
    `M ${W - m - b} ${H - m} H ${W - m} V ${H - m - b}`,
  ];
  return h(
    "g",
    { className: "ps__frame" },
    corners.map((d, i) => h("path", { key: i, d })),
    [-1, 1].map((dir) =>
      h(
        "g",
        { key: dir },
        draw(`M ${CX} ${H - 14} H ${n(CX + dir * 120)}`, "ps__fine"),
        draw(`M ${CX} ${H - 10} H ${n(CX + dir * 96)}`, "ps__fine")
      )
    ),
    h("path", { className: "ps__jewel", d: starPath(CX, H - 12, 4) })
  );
}

// A small diamond node that lights when something reaches it. `d` is its delay within the cycle
// (0–1), so all scenes share one clock.
const node = (x, y, r, d, key) =>
  h("path", {
    key,
    className: "ps__node",
    style: { "--d": d },
    d: `M ${n(x)} ${n(y - r)} L ${n(x + r)} ${n(y)} L ${n(x)} ${n(y + r)} L ${n(x - r)} ${n(y)} Z`,
  });

// Regular octagon (agents, hub) centred on (cx, cy).
function octagon(cx, cy, r) {
  let d = "";
  for (let i = 0; i < 8; i += 1) {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    d += `${i ? "L" : "M"} ${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))} `;
  }
  return `${d}Z`;
}

// ---- 01 Marketing: film strip + aperture ---------------------------------------------------

function Marketing({ uid }) {
  const ax = CX;
  const ay = 70;
  const R = 44;
  const clipA = `${uid}-ap`;
  const clipS = `${uid}-st`;

  // Iris: a hexagon whose edges run on past its corners as the blade lines.
  const blades = [];
  const r = 15;
  for (let i = 0; i < 6; i += 1) {
    const a0 = (i * Math.PI) / 3 - Math.PI / 2;
    const a1 = ((i + 1) * Math.PI) / 3 - Math.PI / 2;
    const x0 = ax + r * Math.cos(a0);
    const y0 = ay + r * Math.sin(a0);
    const x1 = ax + r * Math.cos(a1);
    const y1 = ay + r * Math.sin(a1);
    const dx = (x1 - x0) / r;
    const dy = (y1 - y0) / r;
    blades.push(`M ${n(x0)} ${n(y0)} L ${n(x0 + dx * 70)} ${n(y0 + dy * 70)}`);
  }

  // Film strip: a pattern with a 64-unit period, wider than the window so it can advance by one
  // frame per cycle without a seam. Holes and frames are centred on the axis at rest.
  const top = 128;
  const bot = 172;
  const holes = [];
  for (let x = -35; x <= W + 64; x += 16) {
    holes.push(h("rect", { key: `t${x}`, x, y: top + 5, width: 6, height: 5 }));
    holes.push(h("rect", { key: `b${x}`, x, y: bot - 10, width: 6, height: 5 }));
  }
  const frames = [];
  for (let x = -59; x <= W + 64; x += 64) {
    frames.push(h("rect", { key: x, x, y: top + 14, width: 54, height: bot - top - 28 }));
  }

  return h(
    "g",
    null,
    h(
      "defs",
      null,
      h("clipPath", { id: clipA }, h("circle", { cx: ax, cy: ay, r: R - 5 })),
      h("clipPath", { id: clipS }, h("rect", { x: 28, y: top - 2, width: W - 56, height: bot - top + 4 }))
    ),
    // light falling from the lens onto the strip
    h(
      "g",
      { className: "ps__intro", style: { "--k": 2 } },
      [-1, 1].map((dir) =>
        h("path", {
          key: dir,
          className: "ps__fine",
          d: `M ${n(ax + dir * 28)} ${n(ay + 34)} L ${n(ax + dir * 74)} ${top}`,
        })
      )
    ),
    // aperture
    h(
      "g",
      { className: "ps__intro", style: { "--k": 0 } },
      h("circle", { cx: ax, cy: ay, r: R }),
      h("circle", { className: "ps__fine", cx: ax, cy: ay, r: R - 5 }),
      h(
        "g",
        { clipPath: `url(#${clipA})` },
        h("g", { className: "ps__iris" }, blades.map((d, i) => h("path", { key: i, className: "ps__fine", d })))
      )
    ),
    h("path", { className: "ps__jewel ps__glint", d: starPath(ax, ay, 5) }),
    // film strip
    h(
      "g",
      { className: "ps__intro", style: { "--k": 1 } },
      h("path", { d: `M 28 ${top} H ${W - 28} M 28 ${bot} H ${W - 28}` }),
      h(
        "g",
        { clipPath: `url(#${clipS})` },
        h(
          "g",
          { className: "ps__strip" },
          h("g", { className: "ps__holes" }, holes),
          h("g", { className: "ps__frames" }, frames)
        )
      )
    )
  );
}

// ---- 02 Website & CRM: devices + pipeline --------------------------------------------------

function WebsiteCrm() {
  const py = 150; // pipeline
  const stages = [80, 160, 240];
  const screenLines = (x, y, w, rows) =>
    Array.from({ length: rows }, (_, i) =>
      h("path", { key: i, className: "ps__fine", d: `M ${n(x)} ${n(y + i * 9)} H ${n(x + w * (i % 2 ? 0.62 : 1))}` })
    );

  return h(
    "g",
    null,
    // desktop (centre)
    h(
      "g",
      { className: "ps__intro ps__intro--down", style: { "--k": 0 } },
      h("rect", { x: 108, y: 20, width: 104, height: 68 }),
      h("path", { className: "ps__fine", d: "M 108 30 H 212" }),
      screenLines(118, 42, 84, 4),
      h("path", { d: "M 160 88 V 98 M 140 98 H 180" })
    ),
    // tablet (left) and phone (right), mirrored about the axis
    h(
      "g",
      { className: "ps__intro ps__intro--left", style: { "--k": 1 } },
      h("rect", { x: 44, y: 36, width: 48, height: 62 }),
      screenLines(52, 48, 32, 4),
      h("path", { className: "ps__fine", d: "M 64 92 H 72" })
    ),
    h(
      "g",
      { className: "ps__intro ps__intro--right", style: { "--k": 1 } },
      h("rect", { x: 236, y: 44, width: 32, height: 54 }),
      screenLines(242, 56, 20, 3),
      h("path", { className: "ps__fine", d: "M 248 92 H 256" })
    ),
    // links from each device down to the pipeline
    h(
      "g",
      { className: "ps__intro", style: { "--k": 2 } },
      h("path", { className: "ps__fine ps__dash", d: `M 68 98 V ${py - 8} M 160 98 V ${py - 8} M 252 98 V ${py - 8}` })
    ),
    // pipeline
    [-1, 1].map((dir) => draw(`M ${CX} ${py} H ${n(CX + dir * 124)}`, "", { "--k": 2 }, dir)),
    stages.map((x, i) => node(x, py, 7, [0.08, 0.4, 0.65][i], x)),
    // the CRM card travelling stage to stage
    h(
      "g",
      { className: "ps__card" },
      h("rect", { x: 80 - 15, y: py + 12, width: 30, height: 20 }),
      h("path", { className: "ps__fine", d: `M ${80 - 9} ${py + 19} H ${80 + 9} M ${80 - 9} ${py + 25} H ${80 + 3}` }),
      h("path", { className: "ps__fine", d: `M 80 ${py + 12} V ${py + 7}` })
    )
  );
}

// ---- 03 Optimisation: search → discovery network ------------------------------------------

function Optimisation() {
  const L1 = [88, 160, 232].map((x) => [x, 98]);
  const L2 = [52, 124, 196, 268].map((x) => [x, 152]);
  const src = [CX, 42];
  const seg = ([x0, y0], [x1, y1]) => `M ${x0} ${y0} L ${x1} ${y1}`;
  const links2 = [
    [0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3],
  ];

  return h(
    "g",
    null,
    // search bar
    h(
      "g",
      { className: "ps__intro ps__intro--down", style: { "--k": 0 } },
      h("rect", { x: 92, y: 18, width: 136, height: 24 }),
      h("circle", { cx: 106, cy: 29, r: 5 }),
      h("path", { d: "M 110 33 L 114 37" }),
      h("path", { className: "ps__fine", d: "M 216 25 L 221 30 L 216 35" })
    ),
    h(
      "g",
      { className: "ps__query" },
      [0, 1, 2].map((i) =>
        h("rect", { key: i, className: "ps__word", style: { "--i": i }, x: 124 + i * 26, y: 27, width: 20, height: 4 })
      )
    ),
    // paths from the search out into the network
    h(
      "g",
      { className: "ps__paths" },
      L1.map((p, i) => draw(seg([src[0], src[1]], [p[0], p[1] - 7]), "ps__path", { "--s": 0 }, `a${i}`)),
      links2.map(([a, b], i) =>
        draw(seg([L1[a][0], L1[a][1] + 7], [L2[b][0], L2[b][1] - 7]), "ps__path", { "--s": 1 }, `b${i}`)
      ),
      draw(`M 95 98 H 153 M 167 98 H 225`, "ps__path ps__fine", { "--s": 1 }),
      draw(`M 59 152 H 117 M 131 152 H 189 M 203 152 H 261`, "ps__path ps__fine", { "--s": 2 })
    ),
    L1.map(([x, y], i) => node(x, y, 7, 0.24, `n1${i}`)),
    L2.map(([x, y], i) => node(x, y, 7, 0.48, `n2${i}`))
  );
}

// ---- 04 AI: agents passing a message --------------------------------------------------------

function Ai() {
  const top = [CX, 24];
  const hub = [CX, 82];
  const side = 76;
  const sy = 132;
  const out = [CX, 168];

  return h(
    "g",
    null,
    h(
      "g",
      { className: "ps__intro", style: { "--k": 1 } },
      draw(`M ${CX} ${top[1] + 8} V ${hub[1] - 22}`),
      [-1, 1].map((dir) =>
        h(
          "g",
          { key: dir },
          draw(`M ${n(CX + dir * 16)} ${hub[1] + 16} L ${n(CX + dir * (side - 10))} ${sy - 10}`),
          draw(`M ${n(CX + dir * (side - 10))} ${sy + 10} L ${n(CX + dir * 9)} ${out[1] - 7}`)
        )
      )
    ),
    // input and output
    h("rect", { className: "ps__intro", style: { "--k": 0 }, x: top[0] - 8, y: top[1] - 8, width: 16, height: 16 }),
    node(out[0], out[1], 8, 0.7, "out"),
    // the agents: a central hub and two mirrored sub-agents
    h(
      "g",
      { className: "ps__intro", style: { "--k": 0 } },
      h("path", { d: octagon(hub[0], hub[1], 22) }),
      h("path", { className: "ps__fine", d: octagon(hub[0], hub[1], 16) }),
      [-1, 1].map((dir) => h("path", { key: dir, d: octagon(CX + dir * side, sy, 13) }))
    ),
    h("path", { className: "ps__core", style: { "--d": 0.22 }, d: starPath(hub[0], hub[1], 9) }),
    [-1, 1].map((dir) => node(CX + dir * side, sy, 6, 0.46, `s${dir}`)),
    // the message, splitting at the hub into two mirrored halves
    [-1, 1].map((dir) =>
      h("path", { key: dir, className: "ps__msg", style: { "--dir": dir }, d: starPath(top[0], top[1], 5) })
    )
  );
}

const SCENES = { marketing: Marketing, "website-crm": WebsiteCrm, optimisation: Optimisation, ai: Ai };

function stillOnly() {
  try {
    if (navigator.webdriver === true) return true;
  } catch {
    /* ignore */
  }
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

// <PillarScene pillar="marketing" /> — a figure holding the scene and its caption.
export default function PillarScene({ pillar, className = "", caption = true }) {
  const ref = useRef(null);
  const uid = `ps${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const meta = PILLAR_SCENES[pillar];
  const Scene = SCENES[pillar];

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || stillOnly()) return undefined;
    el.dataset.motion = "on";
    el.dataset.playing = "false";
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.some((e) => e.isIntersecting);
        el.dataset.playing = on ? "true" : "false";
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    const vis = () => {
      if (document.hidden) el.dataset.playing = "false";
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  if (!Scene) return null;

  return h(
    "figure",
    { ref, className: `ps ${className}`.trim(), "data-pillar": pillar },
    h(
      "svg",
      {
        className: "ps__svg",
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": meta.label,
        focusable: "false",
      },
      h(Frame),
      h(Scene, { uid })
    ),
    caption
      ? h(
          "figcaption",
          { className: "ps__caption" },
          h("span", { className: "ps__caption-kind" }, "Illustration"),
          h("span", null, meta.caption)
        )
      : null
  );
}
