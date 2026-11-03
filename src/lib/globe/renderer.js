// WebGL2 planet renderer for the home hero globe.
//
// Pipeline (mirrors engine/render-webgl2/src/renderer.ts, minus the mesh/shadow passes):
//   planet ray-cast (full-screen, HDR target, possibly reduced scale)
//   -> shaders.brightFrag -> shaders.blurFrag x2 (half-res ping-pong)
//   -> shaders.compositeFrag to the canvas (bloom + ACES + gamma + vignette)
import { createProgram, createColorTarget, shaders } from "@engine/render-webgl2";
import { Vec3, Quaternion, Mat3 } from "@engine/math";
import { planetFrag } from "./planet-frag.js";

const AXIAL_TILT = 0.36; // radians (~20°), so the spin reads as a planet, not a ball
const SUN = new Vec3(-0.86, 0.34, 0.38).normalize(); // upper-left, slightly in front

/** Returns a renderer, or null when WebGL2 (or shader compilation) is unavailable. */
export function createGlobeRenderer(canvas) {
  let gl;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const hdrFloat = !!gl.getExtension("EXT_color_buffer_float");
  let progPlanet, progBright, progBlur, progComposite;
  try {
    progPlanet = createProgram(gl, shaders.postVert, planetFrag);
    progBright = createProgram(gl, shaders.postVert, shaders.brightFrag);
    progBlur = createProgram(gl, shaders.postVert, shaders.blurFrag);
    progComposite = createProgram(gl, shaders.postVert, shaders.compositeFrag);
  } catch (err) {
    console.warn("[globe] falling back to the static planet:", err);
    return null;
  }

  const vao = gl.createVertexArray();
  const loc = (prog, name) => gl.getUniformLocation(prog, name);
  const u = {
    res: loc(progPlanet, "u_res"),
    toPlanet: loc(progPlanet, "u_toPlanet"),
    sun: loc(progPlanet, "u_sun"),
    cloud: loc(progPlanet, "u_cloud"),
    ldr: loc(progPlanet, "u_ldr"),
    brightScene: loc(progBright, "u_scene"),
    threshold: loc(progBright, "u_threshold"),
    blurTex: loc(progBlur, "u_tex"),
    blurDir: loc(progBlur, "u_dir"),
    compScene: loc(progComposite, "u_scene"),
    compBloom: loc(progComposite, "u_bloom"),
    bloomIntensity: loc(progComposite, "u_bloom_intensity"),
  };

  let targets = null; // { hdr, bloomA, bloomB }
  let outW = 0, outH = 0;

  const freeTarget = (t) => {
    if (!t) return;
    gl.deleteFramebuffer(t.fbo);
    gl.deleteTexture(t.tex);
  };

  /** Size the drawing buffer (device px) and the planet pass (device px × scale). */
  function resize(width, height, scale) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const pw = Math.max(1, Math.round(w * scale));
    const ph = Math.max(1, Math.round(h * scale));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    outW = w;
    outH = h;
    if (targets && targets.hdr.width === pw && targets.hdr.height === ph) return;
    if (targets) Object.values(targets).forEach(freeTarget);
    const bw = Math.max(1, pw >> 1);
    const bh = Math.max(1, ph >> 1);
    targets = {
      hdr: createColorTarget(gl, pw, ph, { float: hdrFloat, linear: true }),
      bloomA: createColorTarget(gl, bw, bh, { float: hdrFloat, linear: true }),
      bloomB: createColorTarget(gl, bw, bh, { float: hdrFloat, linear: true }),
    };
  }

  /** Draw one frame. `spin` in radians; `tilt` = {x, y} pointer parallax in radians. */
  function render({ spin, tilt, cloud }) {
    if (!targets) return;
    const { hdr, bloomA, bloomB } = targets;

    // world -> planet: undo parallax, axial tilt and spin (in that order).
    const parallax = Quaternion.fromAxisAngle(new Vec3(1, 0, 0), tilt.x)
      .multiply(Quaternion.fromAxisAngle(new Vec3(0, 1, 0), tilt.y));
    const axial = Quaternion.fromAxisAngle(new Vec3(0, 0, 1), AXIAL_TILT);
    const rotation = Quaternion.fromAxisAngle(new Vec3(0, 1, 0), spin);
    const orientation = parallax.multiply(axial).multiply(rotation).normalize();
    const toPlanet = Mat3.fromQuaternion(orientation.conjugate());

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);

    // 1. planet -> HDR
    gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.fbo);
    gl.viewport(0, 0, hdr.width, hdr.height);
    gl.useProgram(progPlanet);
    gl.uniform2f(u.res, hdr.width, hdr.height);
    gl.uniformMatrix3fv(u.toPlanet, false, new Float32Array(toPlanet.e));
    gl.uniform3f(u.sun, SUN.x, SUN.y, SUN.z);
    gl.uniform1f(u.cloud, cloud);
    gl.uniform1f(u.ldr, hdrFloat ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. bloom: bright pass + separable blur, twice
    const bw = bloomA.width, bh = bloomA.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
    gl.viewport(0, 0, bw, bh);
    gl.useProgram(progBright);
    gl.bindTexture(gl.TEXTURE_2D, hdr.tex);
    gl.uniform1i(u.brightScene, 0);
    gl.uniform1f(u.threshold, hdrFloat ? 0.9 : 0.55);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(progBlur);
    gl.uniform1i(u.blurTex, 0);
    for (let i = 0; i < 2; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fbo);
      gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
      gl.uniform2f(u.blurDir, 1 / bw, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fbo);
      gl.bindTexture(gl.TEXTURE_2D, bloomB.tex);
      gl.uniform2f(u.blurDir, 0, 1 / bh);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 3. composite to the canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, outW, outH);
    gl.useProgram(progComposite);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, hdr.tex);
    gl.uniform1i(u.compScene, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
    gl.uniform1i(u.compBloom, 1);
    gl.uniform1f(u.bloomIntensity, 0.75);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }

  function destroy() {
    if (targets) Object.values(targets).forEach(freeTarget);
    targets = null;
    [progPlanet, progBright, progBlur, progComposite].forEach((p) => gl.deleteProgram(p));
    gl.deleteVertexArray(vao);
  }

  return { gl, hdrFloat, resize, render, destroy };
}
