import { useEffect, useSyncExternalStore } from "react";
import soundtrack from "../lib/soundtrack.js";
import "./soundtrack.css";

// Soundtrack — the floating sound toggle (CLAUDE.md · Shared components · soundtrack).
// The engine lives in src/lib/soundtrack.js; this is its one control. Rendered once per page,
// after the footer. On mount it arms the engine so pages without the intro resume the ambient
// bed on the visitor's first tap or key press (if their preference is sound-on).
//
// A real <button> with aria-pressed (state) and a constant accessible name. The icon is four
// 1.5px lines — still when muted, slowly drifting (transform only, ≥ 1.4 s loops) while sound
// plays, and still under prefers-reduced-motion. No light of its own: the page's blooms are
// the design.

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
        <span className="soundtrack__bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      </button>
    </div>
  );
}
