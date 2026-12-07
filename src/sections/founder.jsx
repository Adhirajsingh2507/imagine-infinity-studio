import { useRef } from "react";
import { useReveal } from "../lib/reveal.js";
import "./founder.css";
import Split from "../lib/split.js";

// About · a note from the founder: the portrait (labelled placeholder until the photo arrives)
// and the note in full, signed. Copy unchanged.

export default function Founder() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <section ref={ref} id="founder" data-design-node="founder" className="founder wipe" aria-labelledby="founder-title">
      <div className="founder__inner wrap">
        <figure className="founder__portrait media-placeholder rv mask" aria-label="Image coming soon: portrait of Mohit Shaw, founder">
          <span className="founder__mono" aria-hidden="true">
            MS
          </span>
          <figcaption className="founder__cap" aria-hidden="true">
            <span>Portrait</span>
            <span>Mohit Shaw — photo coming soon</span>
          </figcaption>
        </figure>

        <div className="founder__note">
          <p className="label rv">A note from the founder</p>
          <h2 id="founder-title" className="title split" style={{ "--d": 1 }}>
            <Split>Built on a <span className="gold">bigger vision.</span></Split>
          </h2>
          <div className="founder__text">
            <p className="lead rv" style={{ "--d": 2 }}>
              I&rsquo;m Mohit Shaw, founder of Imagine Infinity Studio.
            </p>
            <p className="body rv" style={{ "--d": 3 }}>
              I started this studio with the belief that businesses deserve more than disconnected services and conventional solutions.
            </p>
            <p className="body rv" style={{ "--d": 4 }}>
              My vision is to bring creativity, digital growth and intelligent technology together — building a studio that can help businesses not only compete in today&rsquo;s world, but prepare for what comes next.
            </p>
            <p className="founder__close rv" style={{ "--d": 5 }}>
              We&rsquo;re just getting started.
            </p>
          </div>
          <p className="founder__sign rv" style={{ "--d": 6 }}>
            <strong>Mohit Shaw</strong>
            <span className="label label--muted">Founder, Imagine Infinity Studio</span>
          </p>
        </div>
      </div>
    </section>
  );
}
