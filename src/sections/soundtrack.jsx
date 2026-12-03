import { useEffect, useSyncExternalStore } from "react";
import soundtrack from "../lib/soundtrack.js";
import "./soundtrack.css";

// Soundtrack — the floating sound toggle (CLAUDE.md · Shared components · soundtrack;
// decisions §1d "Sound toggle": a clear speaker icon plus a visible "Sound" label, on/off state
// announced). The engine lives in src/lib/soundtrack.js and is unchanged; this is its one control.
// Rendered once per page, after the footer. On mount it arms the engine so pages without the
// intro resume the ambient bed on the visitor's first tap or key press (if sound-on).
//
// A real <button>: accessible name "Sound" (contains the visible label), state via aria-pressed,
// so screen readers announce "Sound, toggle button, pressed / not pressed". The visible ON / OFF
// word is decorative for sighted users and hidden from AT to avoid a double announcement.
//
// Art Deco: a tall plaque with a double gold rule and stepped corner brackets. The icon is a
// thin gold-line speaker facing a mirrored fan of sound arcs (on) or a small saltire (off).

const snapshot = () => `${soundtrack.isReady() ? 1 : 0}${soundtrack.isMuted() ? 1 : 0}`;
const serverSnapshot = () => "01";

export default function Soundtrack() {
  const state = useSyncExternalStore(soundtrack.subscribe, snapshot, serverSnapshot);
  const playing = state === "10";

  useEffect(() => {
    soundtrack.arm();
  }, []);

  return (
    <div id="soundtrack" data-design-node="soundtrack" className="soundtrack">
      <button
        type="button"
        className={`soundtrack__toggle${playing ? " is-playing" : ""}`}
        aria-pressed={playing}
        aria-label="Sound"
        title={playing ? "Mute sound" : "Play sound"}
        data-soundtrack-toggle=""
        onClick={() => soundtrack.toggle()}
      >
        <svg
          className="soundtrack__icon"
          viewBox="0 0 32 24"
          width="32"
          height="24"
          aria-hidden="true"
          focusable="false"
        >
          {/* speaker: square magnet + stepped cone, line only */}
          <path className="soundtrack__speaker" d="M3 9h5l7-6v18l-7-6H3z" />
          {/* on: a fan of three arcs, symmetric about the speaker's axis */}
          <g className="soundtrack__waves">
            <path d="M19 9.5a3.5 3.5 0 0 1 0 5" />
            <path d="M22 6.5a7.5 7.5 0 0 1 0 11" />
            <path d="M25 3.5a11.5 11.5 0 0 1 0 17" />
          </g>
          {/* off: a small saltire */}
          <g className="soundtrack__mute">
            <path d="M20 8l8 8M28 8l-8 8" />
          </g>
        </svg>
        <span className="soundtrack__text" aria-hidden="true">
          <span className="soundtrack__label">Sound</span>
          <span className="soundtrack__state">
            <span className="soundtrack__on">On</span>
            <span className="soundtrack__off">Off</span>
          </span>
        </span>
      </button>
    </div>
  );
}
