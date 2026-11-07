import { useEffect, useRef, useState } from "react";
import { starPath } from "../lib/ornament.js";
import "./earth-film.css";

// Home · the Earth film (decisions §2): five pre-rendered stage clips, one per scroll step —
// sun and Earth → whole Earth → India → West Bengal → Kolkata. The screen is pinned while the
// visitor scrolls five steps; entering a step plays its clip once (it holds on its last frame);
// scrolling back shows that stage's last frame. One line of copy per stage (§4), as real text.
//
// Each device downloads only its own cut: 9:16 when the viewport is portrait, else 16:9; AV1
// (webm) where supported, H.264 otherwise. Only the current and next clip are fetched.
// Reduced motion, Save-Data / 2G, and automated renderers (navigator.webdriver) get the
// stage stills instead. Playback waits for the opening (loader → gate → intro) to finish,
// and pauses when the film is off-screen or the tab is hidden.

const STAGES = [
  { id: "1-sun", line: "The next version of your business starts here." },
  { id: "2-earth", line: "Not built to follow the curve. Built to move beyond it." },
  { id: "3-india", line: "Four pillars. Infinite possibilities." },
  { id: "4-bengal", line: "Everything starts somewhere." },
  { id: "5-kolkata", line: "Your next big move starts with an idea.", place: "Kolkata, India" },
];
const SRC = (id, aspect, ext) => `/assets/film/${id}-${aspect}.${ext}`;
const AV1 = 'video/webm; codecs="av01.0.08M.08"';

function pickMode() {
  const aspect = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "9x16" : "16x9";
  const conn = navigator.connection;
  const still =
    navigator.webdriver === true ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    conn?.saveData === true ||
    /(^|-)2g$/.test(conn?.effectiveType ?? "");
  return { aspect, still };
}

const openingActive = () => !!document.querySelector("#opening:not([hidden]):not(.opening--done)");

export default function EarthFilm() {
  const rootRef = useRef(null);
  const videos = useRef([]);
  // ponytail: cut chosen once at mount; rotating a phone mid-film keeps the first cut.
  const [{ aspect, still }] = useState(pickMode);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const steps = [...root.querySelectorAll(".earth-film__step")];
    const vids = videos.current;
    let current = -1;
    let ready = !openingActive();
    let onScreen = false;
    const forward = []; // stage entered moving forward → its clip should play

    const prime = (v) => {
      if (v && v.preload !== "auto") {
        v.preload = "auto";
        v.load();
      }
    };
    const show = (i) => {
      if (i <= current) vids[i].dataset.on = "";
    };
    const sync = () => {
      if (still || current < 0) return;
      const v = vids[current];
      if (ready && onScreen && !document.hidden && forward[current] && !v.ended) {
        v.play().catch(() => {}); // a refused play leaves the previous frame showing
      } else {
        v.pause();
      }
    };

    const enter = (k) => {
      if (k === current) return;
      const prev = current;
      current = k;
      setActive(k);
      if (still) return;
      vids.forEach((v, i) => {
        if (i !== k) v.pause();
        if (i > k) delete v.dataset.on;
      });
      const v = vids[k];
      prime(v);
      prime(vids[k + 1]);
      forward[k] = k > prev;
      if (forward[k]) {
        if (v.currentTime) v.currentTime = 0;
      } else {
        // Backwards: hold this stage's last frame.
        const toEnd = () => {
          v.currentTime = v.duration;
        };
        if (v.readyState >= 1) toEnd();
        else v.addEventListener("loadedmetadata", toEnd, { once: true });
      }
      sync();
    };

    const cleanups = vids.map((v, i) => {
      const on = () => show(i);
      v.addEventListener("playing", on);
      v.addEventListener("seeked", on);
      return () => {
        v.removeEventListener("playing", on);
        v.removeEventListener("seeked", on);
      };
    });

    // The step crossing the middle of the viewport is the current stage.
    const stepIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) enter(steps.indexOf(e.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    steps.forEach((s) => stepIO.observe(s));
    const screenIO = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    screenIO.observe(root);

    let mo = null;
    if (!ready) {
      mo = new MutationObserver(() => {
        if (openingActive()) return;
        ready = true;
        mo.disconnect();
        sync();
      });
      mo.observe(document.getElementById("root") ?? document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["class", "hidden"],
      });
    }
    document.addEventListener("visibilitychange", sync);

    return () => {
      stepIO.disconnect();
      screenIO.disconnect();
      mo?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cleanups.forEach((c) => c());
      vids.forEach((v) => v?.pause());
    };
  }, [still]);

  return (
    <section
      ref={rootRef}
      id="earth-film"
      data-design-node="earth-film"
      className="earth-film"
      aria-label="From orbit to Kolkata"
    >
      <div className="earth-film__screen">
        <div className="earth-film__media" aria-hidden="true">
          {STAGES.map((s, i) =>
            still ? (
              <img
                key={s.id}
                src={SRC(s.id, aspect, "jpg")}
                alt=""
                loading={i ? "lazy" : "eager"}
                data-on={i <= active ? "" : undefined}
              />
            ) : (
              <video
                key={s.id}
                ref={(el) => {
                  videos.current[i] = el;
                }}
                muted
                playsInline
                disablePictureInPicture
                preload={i < 2 ? "auto" : "none"}
              >
                <source src={SRC(s.id, aspect, "webm")} type={AV1} />
                <source src={SRC(s.id, aspect, "mp4")} type="video/mp4" />
              </video>
            ),
          )}
        </div>
        <div className="earth-film__scrim" aria-hidden="true" />
        <div className="earth-film__frame" aria-hidden="true">
          <span className="earth-film__target earth-film__target--tl" />
          <span className="earth-film__target earth-film__target--tr" />
          <span className="earth-film__target earth-film__target--bl" />
          <span className="earth-film__target earth-film__target--br" />
        </div>

        <a className="earth-film__skip" href="#home-hero">
          Skip film
        </a>

        <div className="earth-film__lines">
          {STAGES.map((s, i) => (
            <p key={s.id} className="earth-film__line" data-on={i === active ? "" : undefined}>
              {s.line}
              {s.place && <span className="earth-film__place">{s.place}</span>}
            </p>
          ))}
          <svg className="earth-film__progress" viewBox="0 0 120 12" focusable="false" aria-hidden="true">
            <path d="M 0 6 H 120" className="earth-film__progress-rule" />
            {STAGES.map((s, i) => (
              <path
                key={s.id}
                d={starPath(12 + i * 24, 6, i === active ? 6 : 3.5)}
                className={i <= active ? "earth-film__progress-star--on" : undefined}
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="earth-film__track" aria-hidden="true">
        {STAGES.map((s) => (
          <div key={s.id} className="earth-film__step" />
        ))}
      </div>
    </section>
  );
}
