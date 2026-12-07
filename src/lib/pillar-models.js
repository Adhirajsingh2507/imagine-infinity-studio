// The four pillars as wireframe "products" (decisions §7): one model per pillar, drawn with the
// same stroke, camera and motion — Marketing a cine lens, Website & CRM a set of devices,
// Optimisation a discovery network, AI a loop of connected agents. Illustrations only.
//
// <PillarModel pillar="ai" />                  spins slowly (home catalogue)
// <PillarModel pillar="ai" track={sectionRef} /> turns with the scroll through `track`, showing
//                                              four views — front, three-quarter, profile, plan.
// Plain .js (createElement), like pillar-scenes.js, so it imports from anywhere.

import { createElement as h, useRef, useState } from "react";
import { addLine, box, cylinder, draw, icosphere, knot, merge, mesh, pinProgressOf, prefersStill, ring, transformed, useCanvasLoop } from "./wire3d.js";
import { look } from "./look.js";
import "./pillar-models.css";

export const PILLARS = [
  { id: "marketing", n: "01", name: "Marketing", hook: "Attention is earned.", text: "From scroll-stopping content to full-scale campaigns, we make brands matter.", cta: "Explore Marketing", fig: "Lens" },
  { id: "website-crm", n: "02", name: "Website & CRM", hook: "Not another template.", text: "Immersive websites and connected systems built to make an impression.", cta: "Explore Website & CRM", fig: "Devices" },
  { id: "optimisation", n: "03", name: "Optimisation", hook: "Be the answer.", text: "Get discovered where your customers search, ask and make decisions.", cta: "Explore Optimisation", fig: "Network" },
  { id: "ai", n: "04", name: "AI", hook: "Make intelligence work.", text: "Custom AI agents that converse, qualify, assist and automate.", cta: "Explore AI", fig: "Agents" },
];

export const VIEWS = ["Front", "Three-quarter", "Profile", "Plan"];

const TAU = Math.PI * 2;
const alongZ = (m) => transformed(m, (x, y, z) => [x, z, y]);
const moved = (m, dx, dy, dz, rotY = 0) =>
  transformed(m, (x, y, z) => [x * Math.cos(rotY) + z * Math.sin(rotY) + dx, y + dy, -x * Math.sin(rotY) + z * Math.cos(rotY) + dz]);

function lens() {
  const barrel = alongZ(cylinder(0.85, 1.5, 40, 4));
  const hood = moved(alongZ(cylinder(1.1, 0.4, 40, 2)), 0, 0, -0.95);
  const mount = moved(alongZ(cylinder(0.6, 0.3, 32, 2)), 0, 0, 0.9);
  // aperture: six blades meeting in a hexagon
  const blades = mesh();
  const hex = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU + 0.3; return [Math.cos(a) * 0.32, Math.sin(a) * 0.32, -0.75]; });
  addLine(blades, hex, true);
  hex.forEach(([x, y], i) => {
    const a = (i / 6) * TAU + 0.3 + 1.1;
    addLine(blades, [[x, y, -0.75], [Math.cos(a) * 0.85, Math.sin(a) * 0.85, -0.75]]);
  });
  return merge(barrel, hood, mount, blades);
}

function screen(w, hgt, inset = 0.08) {
  return merge(box(w, hgt, 0.05), box(w - inset * 2, hgt - inset * 2, 0.0));
}

function devices() {
  const lid = transformed(screen(2.3, 1.45), (x, y, z) => [x, y * Math.cos(0.25) + 0.72, z + y * Math.sin(0.25)]);
  const base = moved(box(2.3, 0.05, 1.4), 0, 0, -0.62);
  // a CRM pipeline on the laptop screen: three cards on a rule
  const crm = mesh();
  for (let i = 0; i < 3; i++) {
    const x = -0.7 + i * 0.7;
    addLine(crm, [[x - 0.25, 0.95, -0.03], [x + 0.25, 0.95, -0.03], [x + 0.25, 0.6, -0.03], [x - 0.25, 0.6, -0.03]], true);
  }
  addLine(crm, [[-1, 0.4, -0.03], [1, 0.4, -0.03]]);
  const pipeline = transformed(crm, (x, y, z) => [x, (y - 0.72) * Math.cos(0.25) + 0.72, z + (y - 0.72) * Math.sin(0.25)]);
  const tablet = moved(screen(0.95, 1.3), 1.55, 0.35, 0.25, -0.5);
  const phone = moved(screen(0.5, 0.95), -1.5, 0.2, 0.2, 0.55);
  return transformed(merge(lid, base, pipeline, tablet, phone), (x, y, z) => [x * 0.82, (y - 0.3) * 0.82, z * 0.82]);
}

function network() {
  const net = icosphere(1.15, 1);
  const core = icosphere(0.45, 0);
  // a search ray reaching in from outside to the core
  const ray = addLine(mesh(), [[-2.2, 0.9, -0.6], [-1.1, 0.45, -0.25], [0, 0, 0]]);
  const orbit = transformed(ring(1.6, 72), (x, y, z) => [x, z * 0.35, z]);
  return merge(net, core, ray, orbit);
}

function agents() {
  const loop = knot(2, 3, 0.95, 0.38, 300);
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * TAU;
    const c = 0.95 + 0.38 * Math.cos(3 * t);
    nodes.push(moved(box(0.16, 0.16, 0.16), c * Math.cos(2 * t), 0.38 * Math.sin(3 * t), c * Math.sin(2 * t), t));
  }
  return transformed(merge(loop, ...nodes), (x, y, z) => [x, z, -y]);
}

const BUILD = { marketing: lens, "website-crm": devices, optimisation: network, ai: agents };
const cache = {};
export const pillarMesh = (id) => (cache[id] ??= BUILD[id]());

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export function PillarModel({ pillar, track = null, className = "", label = true }) {
  const ref = useRef(null);
  const st = useRef({ spin: 0.6, item: null, p: null, scrollView: -1 });
  const [view, setView] = useState(0); // the view on show
  const [picked, setPicked] = useState(null); // a view chosen with the switcher, until the scroll moves on
  const pickedRef = useRef(null);
  pickedRef.current = picked;
  const info = PILLARS.find((p) => p.id === pillar);

  const kick = useCanvasLoop(ref, (ctx, w, hgt, dt) => {
    const s = st.current;
    s.item ??= { m: pillarMesh(pillar), fade: [3.2, 6.2] };
    const l = look(dt);
    let ry, rx;
    if (track?.current) {
      const scrollP = pinProgressOf(track.current);
      const sv = Math.min(3, Math.floor(scrollP * 4));
      if (sv !== s.scrollView) {
        // scrolling into the next quarter hands the view back to the scroll
        if (s.scrollView !== -1 && pickedRef.current !== null) setPicked(null);
        s.scrollView = sv;
      }
      const target = pickedRef.current !== null ? (pickedRef.current + 0.5) / 4 : scrollP;
      s.p = s.p === null || prefersStill() || !dt ? target : s.p + (target - s.p) * (1 - Math.exp(-dt * 5));
      const p = s.p;
      ry = -0.35 + p * Math.PI * 1.25;
      rx = 0.18 + smooth(0.62, 0.95, p) * (Math.PI / 2 - 0.25);
      const v = pickedRef.current ?? sv;
      setView((old) => (old === v ? old : v));
    } else {
      if (!prefersStill()) s.spin += dt * 0.25;
      ry = s.spin;
      rx = 0.28;
    }
    Object.assign(s.item, { ry: ry + l.x * 0.25, rx: rx + l.y * 0.12 });
    const fit = Math.min(1, w / hgt); // keep wide models inside tall canvases
    draw(ctx, w, hgt, [s.item], { x: 0, y: 0, z: -4.7 / fit, fov: 0.72 }, { width: w > 500 ? 1.25 : 1.1 });
  });

  const pick = (i) => {
    pickedRef.current = i;
    setPicked(i);
    setView(i);
    kick();
  };

  return h(
    "div",
    { className: `pillar-model-wrap ${className}` },
    h(
      "figure",
      { className: "pillar-model", role: "img", "aria-label": `Illustration: ${info.name} — a wireframe ${info.fig.toLowerCase()}` },
      h("canvas", { ref, className: "pillar-model__canvas", "aria-hidden": "true" }),
      label &&
        h(
          "figcaption",
          { className: "pillar-model__caption", "aria-hidden": "true" },
          h("span", null, `Fig. ${info.n} — ${info.fig}`),
          h("span", null, track ? `View ${view + 1}/4 · ${VIEWS[view]}` : "Illustration"),
        ),
    ),
    track &&
      h(
        "div",
        { className: "pillar-model__views", role: "group", "aria-label": `${info.name} model view` },
        VIEWS.map((name, i) =>
          h("button", { key: name, type: "button", "aria-pressed": view === i, onClick: () => pick(i) }, name),
        ),
      ),
  );
}
