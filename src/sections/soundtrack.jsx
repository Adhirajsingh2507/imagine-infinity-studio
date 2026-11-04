import { useEffect, useSyncExternalStore } from "react";
import soundtrack from "../lib/soundtrack.js";
import "./soundtrack.css";

// Soundtrack — the floating sound toggle (CLAUDE.md · Shared components · soundtrack).
// The engine lives in src/lib/soundtrack.js; this is its one control. Rendered once per page,
// after the footer. On mount it arms the engine so pages without the intro resume the ambient
// bed on the visitor's first tap or key press (if their preference is sound-on).
//
// A real <button> with aria-pressed (state) and a constant accessible name. Art Deco: a square
// plaque with a double gold rule and stepped corner brackets; the icon is five thin gold lines
// mirrored like a fan — flat when muted, breathing slowly (transform only, symmetric pairs)
// while sound plays, and still under prefers-reduced-motion.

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
          <span />
        </span>
      </button>
    </div>
  );
}
