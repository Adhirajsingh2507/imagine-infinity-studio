// Tiny wireframe 3D for canvas 2D: meshes as points + segments, a yaw/pitch camera, depth-faded
// gold strokes. No WebGL needed — a few thousand segments per frame is cheap — so every section
// can own a small canvas. Used by the wireframe space (sections/space.jsx), the hero cage and
// the four pillar models (lib/pillar-models.js).

import { useCallback, useEffect, useRef } from "react";

// ---- meshes ------------------------------------------------------------------------------------

/** A mesh: flat xyz point list and index pairs. */
export function mesh(points = [], segs = []) {
  return { p: points, s: segs };
}

/** Append polyline (list of [x,y,z]) to a mesh; closed joins the ends. */
export function addLine(m, pts, closed = false) {
  const base = m.p.length / 3;
  for (const [x, y, z] of pts) m.p.push(x, y, z);
  for (let i = 0; i < pts.length - 1; i++) m.s.push(base + i, base + i + 1);
  if (closed) m.s.push(base + pts.length - 1, base);
  return m;
}

export function merge(...ms) {
  const out = mesh();
  for (const m of ms) {
    const base = out.p.length / 3;
    out.p.push(...m.p);
    for (const i of m.s) out.s.push(i + base);
  }
  return out;
}

export function transformed(m, fn) {
  const p = [];
  for (let i = 0; i < m.p.length; i += 3) p.push(...fn(m.p[i], m.p[i + 1], m.p[i + 2]));
  return mesh(p, m.s.slice());
}

const TAU = Math.PI * 2;
const circle = (r, n, f) => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r));

export function ring(r, n = 64, y = 0) {
  return addLine(mesh(), circle(r, n, (x, z) => [x, y, z]), true);
}

export function sphere(r, lat = 8, lon = 12, n = 48) {
  const m = mesh();
  for (let i = 1; i < lat; i++) {
    const a = (i / lat) * Math.PI - Math.PI / 2;
    addLine(m, circle(r * Math.cos(a), n, (x, z) => [x, r * Math.sin(a), z]), true);
  }
  for (let j = 0; j < lon; j++) {
    const b = (j / lon) * Math.PI;
    addLine(m, circle(r, n, (u, v) => [u * Math.cos(b), v, u * Math.sin(b)]), true);
  }
  return m;
}

export function box(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2;
  const p = [-x, -y, -z, x, -y, -z, x, y, -z, -x, y, -z, -x, -y, z, x, -y, z, x, y, z, -x, y, z];
  return mesh(p, [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7]);
}

export function cylinder(r, h, n = 32, rings = 2) {
  const m = mesh();
  for (let k = 0; k < rings; k++) addLine(m, circle(r, n, (x, z) => [x, -h / 2 + (h * k) / (rings - 1), z]), true);
  for (let i = 0; i < n; i += n / 8) {
    const a = (i / n) * TAU;
    addLine(m, [[Math.cos(a) * r, -h / 2, Math.sin(a) * r], [Math.cos(a) * r, h / 2, Math.sin(a) * r]]);
  }
  return m;
}

/** Torus around the y axis. */
export function torus(R, r, nu = 36, nv = 12) {
  const m = mesh();
  for (let j = 0; j < nv; j++) {
    const v = (j / nv) * TAU;
    addLine(m, circle(R + r * Math.cos(v), nu, (x, z) => [x, r * Math.sin(v), z]), true);
  }
  for (let i = 0; i < nu; i += 2) {
    const u = (i / nu) * TAU;
    addLine(m, circle(r, nv * 2, (a, b) => [(R + a) * Math.cos(u), b, (R + a) * Math.sin(u)]), true);
  }
  return m;
}

/** Icosphere: vertices and edges (a geodesic network). */
export function icosphere(r, sub = 1) {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  v = v.map(norm);
  for (let s = 0; s < sub; s++) {
    const cache = new Map();
    const mid = (a, b) => {
      const k = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (!cache.has(k)) { v.push(norm(v[a].map((c, i) => (c + v[b][i]) / 2))); cache.set(k, v.length - 1); }
      return cache.get(k);
    };
    f = f.flatMap(([a, b, c]) => { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  const edges = new Set();
  const s = [];
  for (const [a, b, c] of f) for (const [i, j] of [[a, b], [b, c], [c, a]]) {
    const k = i < j ? `${i}_${j}` : `${j}_${i}`;
    if (!edges.has(k)) { edges.add(k); s.push(i, j); }
  }
  return mesh(v.flatMap(([x, y, z]) => [x * r, y * r, z * r]), s);
}

/** A (p,q) torus knot as a tube outline: the centre line plus two offset strands. */
export function knot(p = 2, q = 3, R = 1, r = 0.4, n = 360) {
  const m = mesh();
  const pt = (t, o = 0) => {
    const c = R + r * Math.cos(q * t);
    return [c * Math.cos(p * t), r * Math.sin(q * t) + o, c * Math.sin(p * t)];
  };
  for (const o of [-0.06, 0, 0.06]) addLine(m, Array.from({ length: n }, (_, i) => pt((i / n) * TAU, o)), true);
  return m;
}

/** Lemniscate (∞) tube: rings swept along the curve. */
export function infinity(a = 1, r = 0.16, n = 120, rings = 10) {
  const m = mesh();
  const at = (t) => { const d = 1 + Math.sin(t) ** 2; return [(a * Math.cos(t)) / d, 0, (a * Math.sin(t) * Math.cos(t)) / d]; };
  const frame = (t) => {
    const [x0, , z0] = at(t - 0.01), [x1, , z1] = at(t + 0.01);
    const tx = x1 - x0, tz = z1 - z0, l = Math.hypot(tx, tz);
    return [-tz / l, tx / l]; // in-plane normal
  };
  for (let k = 0; k < rings; k++) {
    const v = (k / rings) * TAU;
    addLine(m, Array.from({ length: n }, (_, i) => {
      const t = (i / n) * TAU, [x, , z] = at(t), [nx, nz] = frame(t);
      return [x + nx * r * Math.cos(v), r * Math.sin(v), z + nz * r * Math.cos(v)];
    }), true);
  }
  for (let i = 0; i < n; i += 4) {
    const t = (i / n) * TAU, [x, , z] = at(t), [nx, nz] = frame(t);
    addLine(m, Array.from({ length: 16 }, (_, k) => { const v = (k / 16) * TAU; return [x + nx * r * Math.cos(v), r * Math.sin(v), z + nz * r * Math.cos(v)]; }), true);
  }
  return m;
}

// ---- drawing -----------------------------------------------------------------------------------

const BUCKETS = 8;
const buckets = Array.from({ length: BUCKETS }, () => []);

/**
 * Draw items with a camera. cam = { x, y, z, yaw, pitch, fov (rad), near }.
 * item = { m, rx, ry, rz, s, x, y, z, alpha, fade: [zNear, zFar], nearFade: [z0, z1] } — fade dims
 * far segments; nearFade dims segments right in front of the camera.
 */
export function draw(ctx, w, h, items, cam, { color = "201,162,39", width = 1 } = {}) {
  const f = (h / 2) / Math.tan((cam.fov ?? 0.9) / 2);
  const cx = w / 2, cy = h / 2;
  const near = cam.near ?? 0.05;
  const cyw = Math.cos(cam.yaw ?? 0), syw = Math.sin(cam.yaw ?? 0);
  const cp = Math.cos(cam.pitch ?? 0), sp = Math.sin(cam.pitch ?? 0);
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  for (const b of buckets) b.length = 0;

  for (const it of items) {
    const { m } = it;
    const n = m.p.length / 3;
    const out = it._buf && it._buf.length === n * 3 ? it._buf : (it._buf = new Float32Array(n * 3));
    const s = it.s ?? 1;
    const ca = Math.cos(it.ry ?? 0), sa = Math.sin(it.ry ?? 0);
    const cb = Math.cos(it.rx ?? 0), sb = Math.sin(it.rx ?? 0);
    const cc = Math.cos(it.rz ?? 0), sc = Math.sin(it.rz ?? 0);
    for (let i = 0; i < n; i++) {
      let x = m.p[i * 3] * s, y = m.p[i * 3 + 1] * s, z = m.p[i * 3 + 2] * s;
      let t = x * cc - y * sc; y = x * sc + y * cc; x = t;            // roll
      t = y * cb - z * sb; z = y * sb + z * cb; y = t;                // tilt
      t = x * ca + z * sa; z = -x * sa + z * ca; x = t;               // spin
      x += (it.x ?? 0) - cam.x; y += (it.y ?? 0) - cam.y; z += (it.z ?? 0) - cam.z;
      // camera: yaw about y, then pitch about x; looks down +z
      t = x * cyw - z * syw; z = x * syw + z * cyw; x = t;
      t = y * cp - z * sp; z = y * sp + z * cp; y = t;
      out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
    }
    const [z0, z1] = it.fade ?? [near, 60];
    const alpha = it.alpha ?? 1;
    for (let k = 0; k < m.s.length; k += 2) {
      const a = m.s[k] * 3, b = m.s[k + 1] * 3;
      let ax = out[a], ay = out[a + 1], az = out[a + 2];
      let bx = out[b], by = out[b + 1], bz = out[b + 2];
      if (az < near && bz < near) continue;
      if (az < near) { const u = (near - az) / (bz - az); ax += (bx - ax) * u; ay += (by - ay) * u; az = near; }
      else if (bz < near) { const u = (near - bz) / (az - bz); bx += (ax - bx) * u; by += (ay - by) * u; bz = near; }
      const zm = (az + bz) / 2;
      const depth = (zm - z0) / (z1 - z0);
      let lum = alpha * (1 - Math.min(1, Math.max(0, depth)) * 0.88);
      if (it.nearFade) lum *= Math.min(1, Math.max(0, (zm - it.nearFade[0]) / (it.nearFade[1] - it.nearFade[0])));
      if (lum < 0.02) continue;
      const bi = Math.min(BUCKETS - 1, Math.floor(lum * BUCKETS));
      buckets[bi].push(cx + (ax * f) / az, cy - (ay * f) / az, cx + (bx * f) / bz, cy - (by * f) / bz);
    }
  }
  for (let i = 0; i < BUCKETS; i++) {
    const b = buckets[i];
    if (!b.length) continue;
    ctx.strokeStyle = `rgba(${color},${((i + 0.5) / BUCKETS).toFixed(3)})`;
    ctx.beginPath();
    for (let k = 0; k < b.length; k += 4) { ctx.moveTo(b[k], b[k + 1]); ctx.lineTo(b[k + 2], b[k + 3]); }
    ctx.stroke();
  }
}

/** Project one world point (for HUD labels and node dots). Returns [sx, sy, z] or null. */
export function projectPoint(w, h, cam, x, y, z) {
  const f = (h / 2) / Math.tan((cam.fov ?? 0.9) / 2);
  let dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const cyw = Math.cos(cam.yaw ?? 0), syw = Math.sin(cam.yaw ?? 0);
  const cp = Math.cos(cam.pitch ?? 0), sp = Math.sin(cam.pitch ?? 0);
  let t = dx * cyw - dz * syw; dz = dx * syw + dz * cyw; dx = t;
  t = dy * cp - dz * sp; dz = dy * sp + dz * cp; dy = t;
  if (dz < (cam.near ?? 0.05)) return null;
  return [w / 2 + (dx * f) / dz, h / 2 - (dy * f) / dz, dz];
}

// ---- loop ------------------------------------------------------------------------------------

export const prefersStill = () =>
  navigator.webdriver === true || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 0 when el's top meets the viewport bottom, 1 when its bottom leaves the top. */
export function progressOf(el) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
}

/** 0 → 1 while a tall pinned element scrolls past (top at viewport top → bottom at viewport bottom). */
export function pinProgressOf(el) {
  const r = el.getBoundingClientRect();
  const span = r.height - window.innerHeight;
  return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : progressOf(el);
}

/**
 * Run frame(ctx, w, h, dt, t) on a canvas while it is on screen and the tab is visible. DPR is
 * capped (2 on laptops, 1.5 on phones); under reduced motion or automation it draws a single
 * frame (and again on resize). `fixed` skips the on-screen check (a fixed backdrop).
 * Returns kick(): draw a frame now (for state changes while still, e.g. a chosen view).
 */
export function useCanvasLoop(ref, frame, { fixed = false } = {}) {
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const kickRef = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const still = prefersStill();
    let w = 0, h = 0, raf = 0, last = 0, t = 0, onScreen = fixed;

    const paint = (dt) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dpr = canvas.width / Math.max(1, w);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frameRef.current(ctx, w, h, dt, t);
    };
    const tick = (now) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      t += dt;
      paint(dt);
      schedule();
    };
    const running = () => !still && onScreen && document.visibilityState === "visible";
    function schedule() {
      if (!raf && running()) raf = requestAnimationFrame(tick);
    }
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      const cap = Math.min(window.devicePixelRatio || 1, matchMedia("(max-width: 700px)").matches ? 1.5 : 2);
      canvas.width = Math.max(1, Math.round(w * cap));
      canvas.height = Math.max(1, Math.round(h * cap));
      paint(0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = fixed ? null : new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (running()) schedule(); else stop();
    });
    io?.observe(canvas);
    const onVis = () => (running() ? schedule() : stop());
    document.addEventListener("visibilitychange", onVis);
    resize();
    schedule();
    kickRef.current = () => (running() ? schedule() : paint(0));
    return () => { kickRef.current = null; stop(); ro.disconnect(); io?.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [ref, fixed]);
  return useCallback(() => kickRef.current?.(), []);
}
