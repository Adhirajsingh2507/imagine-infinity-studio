import { useCallback, useEffect, useRef, useState } from "react";
import "./opening.css";

// Opening (CLAUDE.md · Shared components · opening; ported from content/old-site-intro.txt).
// Home page only, on every load: loader → enter gate → intro video → site.
//
//   loader   "AN IDEA TAKES SHAPE", 1px gold bar, "Imagine Infinity Studio · Entering orbit · N%".
//            Progress follows the page's `load` event and the intro video's buffer.
//   gate     "IMAGINE INFINITY" + Enter / Enter without sound. The click calls
//            soundtrack.unlock() inside the gesture (browsers only allow audio from one).
//   intro    assets/intro.mp4 full-screen, contain, muted, playsinline; Skip intro, Escape,
//            16.5 s safety timeout → soundtrack.introEnded() and a fade into the site.
//   done     the overlay unmounts; the root stays as an empty, hidden node.
//
// Reduced motion → loader and gate, no video, straight in. navigator.webdriver → the whole
// sequence is skipped, so automated renderers see the page itself.
//
// The overlay's light is the aurora ground: two huge static radial blooms (violet, peach-gold)
// drifting on transform/opacity only, kept off the centred text.

// soundtrack is its own task; until src/lib/soundtrack.js exists this resolves to nothing.
const soundtrackModules = import.meta.glob("../lib/soundtrack.js", { eager: true });
function audio() {
  const mod = soundtrackModules["../lib/soundtrack.js"];
  const api = mod?.default ?? mod;
  if (api && typeof api.unlock === "function") return api;
  if (typeof window !== "undefined" && window.__IIAudio) return window.__IIAudio;
  return null;
}

const VIDEO_SRC = "/assets/intro.mp4";
const FADE_MS = 900;
const SAFETY_MS = 16500; // the video is ~15 s, in case `ended` misfires
const BUFFER_WAIT_MS = 2500; // don't hold the black screen too long for the first frame
const LOADER_MAX_MS = 7000; // never strand a visitor on the loader

function shouldSkip() {
  if (typeof navigator === "undefined") return true;
  return navigator.webdriver === true;
}
function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Opening() {
  const [skipped] = useState(shouldSkip);
  const [reduce] = useState(prefersReducedMotion);
  // loader → gate → intro → done; each overlay also has a fading-out flag.
  const [stage, setStage] = useState(skipped ? "done" : "loader");
  const [panelOut, setPanelOut] = useState(false); // loader text fading before the gate
  const [leaving, setLeaving] = useState(false); // whole overlay fading into the site
  const [pct, setPct] = useState(0);
  const [introReady, setIntroReady] = useState(false);

  const videoRef = useRef(null);
  const enterRef = useRef(null);
  const mutedRef = useRef(null);
  const skipRef = useRef(null);
  const ended = useRef(false);
  const timers = useRef([]);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Hold the page still behind the overlay.
  useEffect(() => {
    if (stage === "done") return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [stage]);

  // ---- loader -------------------------------------------------------------------------
  useEffect(() => {
    if (stage !== "loader") return undefined;
    let raf = 0;
    let shown = 0;
    let loaded = document.readyState === "complete";
    const start = performance.now();
    const onLoad = () => {
      loaded = true;
    };
    addEventListener("load", onLoad);

    const videoFraction = () => {
      const v = videoRef.current;
      if (reduce || !v) return 1;
      if (v.readyState >= 4) return 1;
      try {
        if (v.duration && v.buffered.length) return Math.min(1, v.buffered.end(0) / Math.min(v.duration, 4));
      } catch {
        /* buffered can throw while the source is swapping */
      }
      return 0;
    };

    const tick = (now) => {
      const elapsed = now - start;
      const timedOut = elapsed > LOADER_MAX_MS;
      // Real signals set the ceiling; the shown value eases up to it so the bar never jumps.
      const ready = (loaded ? 0.5 : 0) + 0.5 * videoFraction();
      const target = timedOut ? 1 : Math.max(Math.min(elapsed / 2400, 0.35), ready);
      shown += (target - shown) * 0.08;
      if (target >= 1 && shown > 0.995) shown = 1;
      setPct(Math.round(shown * 100));
      if (shown >= 1) {
        later(() => setPanelOut(true), 250);
        later(() => {
          setPanelOut(false);
          setStage("gate");
        }, 250 + FADE_MS);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("load", onLoad);
    };
  }, [stage, reduce, later]);

  // ---- gate ---------------------------------------------------------------------------
  useEffect(() => {
    if (stage === "gate") enterRef.current?.focus({ preventScroll: true });
  }, [stage]);

  const finish = useCallback(() => {
    setLeaving(true);
    later(() => {
      setLeaving(false);
      setStage("done");
      scrollTo(0, 0);
    }, FADE_MS);
  }, [later]);

  const endIntro = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    try {
      audio()?.introEnded?.();
    } catch {
      /* the site must still open if audio fails */
    }
    finish();
    later(() => {
      const v = videoRef.current;
      try {
        v?.pause();
      } catch {
        /* already gone */
      }
    }, FADE_MS);
  }, [finish, later]);

  const enter = useCallback(
    (withSound) => {
      if (stage !== "gate" || leaving) return;
      const v = videoRef.current;
      const hasIntro = !reduce && !!v && typeof v.canPlayType === "function" && v.canPlayType("video/mp4") !== "";
      try {
        audio()?.unlock?.(withSound, hasIntro); // inside the click: satisfies the autoplay rule
      } catch {
        /* the site must still open if audio fails */
      }
      if (!hasIntro) {
        finish();
        return;
      }
      // Start playback inside the gesture too, then cross-fade the gate away over the video.
      try {
        v.currentTime = 0;
      } catch {
        /* not seekable yet */
      }
      let began = false;
      const go = () => {
        if (began) return;
        began = true;
        setIntroReady(true);
        later(endIntro, SAFETY_MS);
      };
      v.addEventListener("ended", endIntro, { once: true });
      v.addEventListener("playing", go, { once: true });
      later(go, BUFFER_WAIT_MS);
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(go); // blocked → still reveal and advance
      setStage("intro");
    },
    [stage, leaving, reduce, finish, endIntro, later],
  );

  // ---- intro --------------------------------------------------------------------------
  useEffect(() => {
    if (stage !== "intro") return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") endIntro();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [stage, endIntro]);

  useEffect(() => {
    if (stage === "intro" && introReady) skipRef.current?.focus({ preventScroll: true });
  }, [stage, introReady]);

  // Keep Tab inside the gate while it is open (it is a modal step).
  const trapGate = (e) => {
    if (e.key !== "Tab") return;
    const first = enterRef.current;
    const last = mutedRef.current;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  // Skipped (automation) or finished: an empty, hidden root. The video stays referenced but
  // fetches nothing (preload="none").
  if (stage === "done") {
    return (
      <section id="opening" data-design-node="opening" className="opening opening--done" hidden aria-hidden="true">
        {skipped && <video src={VIDEO_SRC} preload="none" muted playsInline tabIndex={-1} />}
      </section>
    );
  }

  const fading = leaving ? " is-leaving" : "";

  return (
    <section
      id="opening"
      data-design-node="opening"
      className={`opening opening--${stage}${fading}`}
      role="dialog"
      aria-modal="true"
      aria-label="Imagine Infinity Studio — opening"
    >
      {/* The ground and its light. Decorative, static gradients that drift on transform. */}
      <div className="opening__light" aria-hidden="true">
        <span className="opening__bloom opening__bloom--violet" />
        <span className="opening__bloom opening__bloom--gold" />
      </div>

      {/* Mounted from the start so it buffers during the loader; shown on the intro stage. */}
      <div className={`opening__intro${introReady ? " is-ready" : ""}`}>
        <video
          ref={videoRef}
          className="opening__video"
          src={VIDEO_SRC}
          muted
          playsInline
          preload={reduce ? "none" : "auto"}
          tabIndex={-1}
          aria-hidden="true"
          disablePictureInPicture
        />
        <div className="opening__grade" aria-hidden="true" />
        {stage === "intro" && (
          <button ref={skipRef} type="button" className="opening__skip" onClick={endIntro}>
            Skip intro
            <span className="opening__skip-arrow" aria-hidden="true">→</span>
          </button>
        )}
      </div>

      {stage === "loader" && (
        <div className={`opening__panel opening__loader${panelOut ? " is-out" : ""}`}>
          <p className="opening__word">AN&nbsp;IDEA TAKES&nbsp;SHAPE</p>
          <div
            className="opening__bar"
            role="progressbar"
            aria-label="Loading"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <span style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <p className="opening__meta">
            <span>Imagine Infinity Studio</span>
            <span>
              Entering orbit · <span className="opening__pct">{pct}</span>%
            </span>
          </p>
        </div>
      )}

      {(stage === "gate" || stage === "intro") && (
        <div className="opening__panel opening__gate" onKeyDown={trapGate} inert={stage !== "gate"}>
          <h2 className="opening__word">IMAGINE&nbsp;INFINITY</h2>
          <p className="opening__sub">An idea takes shape — best experienced with sound.</p>
          <button ref={enterRef} type="button" className="opening__enter" onClick={() => enter(true)}>
            Enter
          </button>
          <button ref={mutedRef} type="button" className="opening__muted" onClick={() => enter(false)}>
            Enter without sound
          </button>
        </div>
      )}
    </section>
  );
}
