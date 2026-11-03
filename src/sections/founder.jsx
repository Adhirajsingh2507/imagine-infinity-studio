import "./founder.css";

// About · A note from the founder.
// A letter, set quietly on the left, beside a portrait frame on the right (the owner has not
// supplied the photo yet, so it is a labelled placeholder lit by the same aurora light).
// The light is the only decorative device: one large violet field behind the portrait and a
// faint peach-gold warmth beneath it, both kept off the letter.
export default function Founder() {
  return (
    <section id="founder" data-design-node="founder" className="founder" aria-labelledby="founder-title">
      <div className="founder__light" aria-hidden="true">
        <span className="founder__bloom founder__bloom--violet" />
        <span className="founder__bloom founder__bloom--gold" />
      </div>

      <div className="founder__letter">
        <p className="founder__eyebrow">A note from the founder</p>
        <h2 id="founder-title" className="founder__title">Built on a bigger vision.</h2>

        <div className="founder__body">
          <p>I'm Mohit Shaw, founder of Imagine Infinity Studio.</p>
          <p>
            I started this studio with the belief that businesses deserve more than disconnected
            services and conventional solutions.
          </p>
          <p>
            My vision is to bring creativity, digital growth and intelligent technology together —
            building a studio that can help businesses not only compete in today's world, but
            prepare for what comes next.
          </p>
        </div>

        <p className="founder__close">We're just getting started.</p>

        <p className="founder__sign">
          <strong className="founder__name">Mohit Shaw</strong>
          <span className="founder__role">Founder, Imagine Infinity Studio</span>
        </p>
      </div>

      <figure className="founder__portrait media-placeholder" aria-label="Image coming soon: portrait of Mohit Shaw, founder">
        <span className="founder__portrait-light" aria-hidden="true" />
        <figcaption className="founder__caption">
          <span className="founder__caption-index">Portrait</span>
          <span>Mohit Shaw — photo coming soon</span>
        </figcaption>
      </figure>
    </section>
  );
}
