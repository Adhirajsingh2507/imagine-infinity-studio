// Soundtrack — the site's audio engine (CLAUDE.md · Shared components · soundtrack).
// Ported from the previous site's engine (content/old-site-intro.txt, "AUDIO"):
//
//   intro    assets/audio/animation_video.mp3, plays with the home page's intro video.
//   ambient  assets/audio/Website.mp3, a looped bed that follows the visitor across pages.
//
// HTMLAudio has no parameter automation, so volumes are stepped by hand every 40 ms
// (click-free crossfades). The sound preference lives in localStorage `ii_sound` ("on"/"off");
// the bed's position is saved to `ii_amb_pos` every 500 ms and on `pagehide`, so the next page
// resumes the bed where this one left off. Every storage access is wrapped in try/catch.
//
// Browsers block audio until a user gesture:
//   - home: the Opening's Enter button calls unlock(withSound, hasIntro) inside its click;
//   - other pages: arm() waits for the visitor's first pointerdown/keydown and, if their
//     preference is sound-on, resumes the bed (fading in);
//   - anywhere: the floating toggle is itself a gesture, so toggle() can start the bed.
//
// API: unlock(withSound, hasIntro), introEnded(), toggle(), plus arm(), isReady(), isMuted()
// and subscribe(fn) for the toggle's UI. Also exposed as window.__IIAudio like the old site.

const KEY = "ii_sound";
const POS = "ii_amb_pos";
const INTRO_SRC = "/assets/audio/animation_video.mp3";
const AMB_SRC = "/assets/audio/Website.mp3";
const INTRO_VOL = 0.75; // the "calibration knobs" — tune to taste
const AMB_VOL = 0.55;
const STEP_MS = 40;
const SAVE_MS = 500;

let intro = null;
let amb = null;
let phase = "intro";
let muted = true;
let ready = false;
let armed = false;
let saveTimer = 0;
const fades = new WeakMap();
const listeners = new Set();

const hasWindow = typeof window !== "undefined";

function reduceMotion() {
  try {
    return hasWindow && typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function remember() {
  try {
    localStorage.setItem(KEY, muted ? "off" : "on");
  } catch {
    /* storage blocked: the preference just isn't kept */
  }
}
function storedPos() {
  try {
    const p = parseFloat(localStorage.getItem(POS));
    return Number.isFinite(p) && p > 0 ? p : 0;
  } catch {
    return 0;
  }
}
function savePos() {
  try {
    if (amb && !amb.paused && Number.isFinite(amb.currentTime)) localStorage.setItem(POS, amb.currentTime.toFixed(1));
  } catch {
    /* storage blocked */
  }
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* a broken listener must not stop the audio */
    }
  });
}

function play(a) {
  if (!a) return;
  try {
    const p = a.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch {
    /* blocked or not ready */
  }
}
function pause(a) {
  try {
    a?.pause();
  } catch {
    /* already gone */
  }
}

// Step the volume by hand: HTMLAudio has no ramps, and a jump is an audible click.
function fadeTo(a, to, ms) {
  if (!a) return;
  const prev = fades.get(a);
  if (prev) clearInterval(prev);
  const from = a.volume;
  const steps = Math.max(1, Math.round((ms || 800) / STEP_MS));
  let i = 0;
  const id = setInterval(() => {
    i++;
    try {
      a.volume = Math.max(0, Math.min(1, from + (to - from) * (i / steps)));
    } catch {
      /* iOS ignores volume; harmless */
    }
    if (i >= steps) {
      clearInterval(id);
      fades.delete(a);
    }
  }, STEP_MS);
  fades.set(a, id);
}

// Target volume for a track in the current phase.
function wantVol(a) {
  if (a === intro) return phase === "intro" ? INTRO_VOL : 0;
  return phase === "ambient" ? AMB_VOL : 0;
}
function apply(a, ms) {
  if (a) fadeTo(a, muted ? 0 : wantVol(a), ms);
}
function applyAll(ms) {
  apply(intro, ms);
  apply(amb, ms);
  emit();
}

function startAmbient() {
  if (phase === "ambient") return;
  phase = "ambient";
  play(amb);
  apply(intro, 1400);
  apply(amb, 2200);
  setTimeout(() => pause(intro), 1600); // free the one-shot once it's silent
  emit();
}

// Resume the bed where the previous page left it. Seeking before metadata is ignored by some
// browsers, so wait for it when needed.
function seekToSaved(a) {
  const pos = storedPos();
  if (!pos) return;
  const seek = () => {
    try {
      const d = a.duration;
      a.currentTime = Number.isFinite(d) && d > 0 ? pos % d : pos;
    } catch {
      /* not seekable */
    }
  };
  if (a.readyState >= 1) seek();
  else a.addEventListener("loadedmetadata", seek, { once: true });
}

function onVisibility() {
  if (!ready) return;
  if (document.hidden) {
    savePos();
    pause(intro);
    pause(amb);
  } else if (!muted) {
    if (phase === "intro") play(intro);
    play(amb);
  }
}

/**
 * Boot the audio. Must run inside a user gesture (click / keydown / pointerdown).
 * @param {boolean} withSound false for "Enter without sound"
 * @param {boolean} hasIntro  true when the intro video is about to play
 */
export function unlock(withSound, hasIntro) {
  if (ready || !hasWindow || typeof Audio === "undefined") return;
  ready = true;

  if (hasIntro) {
    intro = new Audio(INTRO_SRC);
    intro.preload = "auto";
    intro.volume = 0;
  }
  amb = new Audio(AMB_SRC);
  amb.loop = true;
  amb.preload = "auto";
  amb.volume = 0;
  seekToSaved(amb);

  const pref = stored();
  if (withSound === false) muted = true; // "Enter without sound"
  else if (pref === "off") muted = true;
  else if (pref === "on") muted = false;
  else muted = reduceMotion(); // reduced motion starts silent; the toggle opts in

  // Satisfy the autoplay rule now, inside the gesture: start silent, ramp afterwards.
  play(intro);
  play(amb);
  phase = "intro";
  if (hasIntro) applyAll(300); // intro track audible, the bed waits
  else startAmbient(); // no video → straight to the bed, fading in

  document.addEventListener("visibilitychange", onVisibility);
  addEventListener("pagehide", savePos);
  saveTimer = setInterval(savePos, SAVE_MS);
  emit();
}

/** The intro video ended or was skipped: hand off to the looped bed. */
export function introEnded() {
  if (!ready) return;
  // Default to silence once the animation is over; the toggle (or a stored "on") opts back in.
  if (stored() !== "on") muted = true;
  startAmbient();
}

/** Mute / unmute. Before unlock, the click itself is the gesture that starts the bed. */
export function toggle() {
  if (!ready) {
    muted = false;
    remember();
    unlock(true, false);
    return;
  }
  muted = !muted;
  remember();
  if (!muted) {
    if (phase === "intro") play(intro);
    play(amb);
  }
  applyAll(500);
}

// Gestures inside these never auto-unlock: the Opening's gate makes its own unlock() call (with
// the intro), and the toggle's own click handles itself.
function ownedElsewhere(target) {
  if (document.querySelector("#opening:not([hidden])")) return true;
  return !!(target && typeof target.closest === "function" && target.closest("[data-soundtrack-toggle]"));
}

/**
 * Pages without the intro: browsers block autoplay, so wait for the visitor's first
 * pointerdown/keydown and resume the bed (fading in) if their preference is sound-on.
 */
export function arm() {
  if (armed || ready || !hasWindow) return;
  armed = true;
  const opts = { capture: true, passive: true };
  // pointerdown/keydown per the spec; a touch's pointerdown is not yet a "user activation" in
  // browsers, so its pointerup / touchend gets a second chance.
  const events = ["pointerdown", "keydown", "pointerup", "touchend"];
  const off = () => events.forEach((t) => removeEventListener(t, onGesture, opts));
  function onGesture(e) {
    if (ready) return off();
    if (ownedElsewhere(e.target)) return;
    if (stored() !== "on") return off(); // preference is off/unset: the toggle opts in later
    const ua = navigator.userActivation;
    if (ua && !ua.isActive) return; // not a playable gesture yet (touch pointerdown)
    off();
    unlock(true, false);
  }
  events.forEach((t) => addEventListener(t, onGesture, opts));
}

export const isReady = () => ready;
export const isMuted = () => muted;
export const getPhase = () => phase;

/** Subscribe to state changes (ready / muted / phase). Returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const api = { unlock, introEnded, toggle, arm, isReady, isMuted, getPhase, subscribe };
if (hasWindow) window.__IIAudio = api;
export default api;
