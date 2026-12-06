// Shared "look" input for the wireframe scenes: the mouse on laptops, the phone's tilt on phones.
// Tilt starts off (iOS needs a tap to grant it). The hero's prompt cycles it:
//   off → follow (the view follows the phone) → locked (holds the current angle) → follow …
// Scenes call look(dt) each frame for a smoothed { x, y } in [-1, 1].

const state = { x: 0, y: 0, tx: 0, ty: 0, mode: "off", base: null };
const subs = new Set();
const clamp = (v) => Math.max(-1, Math.min(1, v));
let wired = false;

function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      state.tx = (e.clientX / innerWidth) * 2 - 1;
      state.ty = (e.clientY / innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

function onOrient(e) {
  if (state.mode !== "follow" || e.beta == null) return;
  if (!state.base) state.base = { b: e.beta, g: e.gamma };
  state.tx = clamp((e.gamma - state.base.g) / 25);
  state.ty = clamp((e.beta - state.base.b) / 25);
}

export function look(dt) {
  wire();
  const k = 1 - Math.exp(-dt * 3);
  state.x += (state.tx - state.x) * k;
  state.y += (state.ty - state.y) * k;
  return state;
}

export const canTilt = () =>
  typeof window !== "undefined" && "DeviceOrientationEvent" in window && matchMedia("(pointer: coarse)").matches;

export const tiltMode = () => state.mode;

export function onTiltChange(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

const set = (mode) => {
  state.mode = mode;
  subs.forEach((fn) => fn(mode));
};

/** One tap: grant + follow, then lock / unlock. */
export async function tapTilt() {
  if (state.mode === "off") {
    const D = window.DeviceOrientationEvent;
    if (typeof D?.requestPermission === "function") {
      try {
        if ((await D.requestPermission()) !== "granted") return set("denied");
      } catch {
        return set("denied");
      }
    }
    window.addEventListener("deviceorientation", onOrient);
    state.base = null;
    return set("follow");
  }
  if (state.mode === "follow") return set("locked");
  if (state.mode === "locked") {
    state.base = null; // re-centre on the phone's current angle
    return set("follow");
  }
  return undefined;
}
