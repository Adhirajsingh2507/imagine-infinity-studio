import { useCallback, useEffect, useRef, useState } from "react";
import "./opening.css";
import { starPath } from "../lib/ornament.js";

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
// Art Deco, mirrored about the vertical axis and filling the whole viewport: an ink ground with a
// faint midnight glow and a mirrored star field, a double-ruled frame with stepped corners and
// keystones, a gold sunburst fan crowning the centred word, and chevron rules either side of the
// labels. Gold is line, type and ornament only. Everything decorative is aria-hidden.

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

// Deterministic star field: generated for the left half only, then mirrored.
const STARS = (() => {
  let seed = 23;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const left = Array.from({ length: 12 }, () => ({
    x: 5 + rand() * 36,
    y: 6 + rand() * 86,
    s: rand() < 0.2 ? 3 : rand() < 0.55 ? 2 : 1,
    o: 0.16 + rand() * 0.34,
  }));
  return left.flatMap((p) => [p, { ...p, x: 100 - p.x }]);
})();

// Sunburst fan crowning the word: rays between two arcs over a solid keystone hub. Symmetric
// about x = 60 (ray angles mirror 180° − a).
function Fan() {
  const rays = [15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
  return (
    <svg className="opening__fan" viewBox="0 0 120 64" focusable="false" aria-hidden="true">
      {rays.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const r1 = i % 2 ? 40 : 48;
        return (
          <line
            key={deg}
            x1={(60 + 15 * Math.cos(a)).toFixed(2)}
            y1={(60 - 15 * Math.sin(a)).toFixed(2)}
            x2={(60 + r1 * Math.cos(a)).toFixed(2)}
            y2={(60 - r1 * Math.sin(a)).toFixed(2)}
          />
        );
      })}
      <path d="M 6 60 A 54 54 0 0 1 114 60" />
      <path d="M 46 60 A 14 14 0 0 1 74 60 Z" className="opening__fan-core" />
      <path d="M 0 61 H 120" />
    </svg>
  );
}

// Double rule with a centre four-point star and chevrons pointing in at it, mirrored.
function Rule() {
  return (
    <svg className="opening__rule" viewBox="0 0 240 16" focusable="false" aria-hidden="true">
      <path d="M 0 6 H 100 M 0 10 H 100 M 140 6 H 240 M 140 10 H 240" />
      <path d="M 104 3 L 109 8 L 104 13 M 136 3 L 131 8 L 136 13" />
      <path d={starPath(120, 8, 7.5)} className="opening__rule-gem" />
    </svg>
  );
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
      {/* Ground, star field and the stepped double-ruled frame. Decorative. */}
      <div className="opening__ground" aria-hidden="true">
        <div className="opening__stars">
          {STARS.map((p, i) => (
            <span
              key={i}
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, opacity: p.o }}
            />
          ))}
        </div>
        <div className="opening__frame">
          <span className="opening__corner opening__corner--tl" />
          <span className="opening__corner opening__corner--tr" />
          <span className="opening__corner opening__corner--bl" />
          <span className="opening__corner opening__corner--br" />
          <span className="opening__keystone opening__keystone--top" />
          <span className="opening__keystone opening__keystone--bottom" />
        </div>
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
          <Fan />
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
            <span className="opening__dot" aria-hidden="true">·</span>
            <span>
              Entering orbit · <span className="opening__pct">{pct}</span>%
            </span>
          </p>
        </div>
      )}

      {(stage === "gate" || stage === "intro") && (
        <div className="opening__panel opening__gate" onKeyDown={trapGate} inert={stage !== "gate"}>
          <Fan />
          <h2 className="opening__word">IMAGINE&nbsp;INFINITY</h2>
          <Rule />
          <p className="opening__sub">An idea takes shape — best experienced with sound.</p>
          <button ref={enterRef} type="button" className="opening__enter" onClick={() => enter(true)}>
            <span className="opening__enter-text">Enter</span>
          </button>
          <button ref={mutedRef} type="button" className="opening__muted" onClick={() => enter(false)}>
            Enter without sound
          </button>
        </div>
      )}
    </section>
  );
}
