import { useEffect, useRef } from "react";
import "./svc-website-crm.css";

// Services · 02 — Website & CRM. "Services creates understanding."
// The mockup's Services board row for Website & CRM: a small "02 /" label, a thin-serif title and
// a short statement beside a frame lit in the pillar's own identity — interactive 3D interfaces.
// No screenshots have been supplied yet, so the frame is a labelled placeholder: three glass UI
// planes floating in depth (a website, a CRM dashboard, a lead pipeline), lit from behind by the
// section's violet and peach-gold light. The stack turns gently towards the pointer and drifts
// on its own otherwise. Below, the three things we build, then the closing line and one action.
// All decoration is light and hairlines (transform/opacity only), aria-hidden.
const GROUPS = [
  {
    id: "immersive",
    title: "Immersive Websites",
    items: [
      "3D and WebGL experiences",
      "Scroll-driven storytelling and interactive animations",
      "Premium brand and portfolio websites",
      "High-performance landing pages",
      "Custom UI/UX and responsive development",
    ],
  },
  {
    id: "platforms",
    title: "E-commerce & Digital Platforms",
    items: [
      "Custom e-commerce storefronts",
      "Product discovery and conversion-focused experiences",
      "Interactive product presentations",
      "Custom web applications and digital platforms",
    ],
  },
  {
    id: "crm",
    title: "CRM & Connected Systems",
    items: [
      "Custom CRM dashboards",
      "Lead capture and pipeline management",
      "WhatsApp and communication integrations",
      "Business workflows and reporting dashboards",
      "CRM integrations with marketing and AI tools",
    ],
  },
];

// Bar heights (%) for the dashboard plane — abstract shapes, not data.
const BARS = [38, 54, 46, 70, 62, 84, 76];

const Arrow = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M5 11L11 5M6 5h5v5" />
  </svg>
);

// Turns the stack towards the pointer: writes two custom properties, eased in rAF, and only
// while the frame is on screen. Touch, coarse pointers and reduced motion keep the CSS drift.
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduce.matches || !fine.matches) return undefined;

    let target = { x: 0, y: 0 };
    let now = { x: 0, y: 0 };
    let raf = 0;
    let visible = false;

    const step = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      el.style.setProperty("--tilt-x", now.x.toFixed(4));
      el.style.setProperty("--tilt-y", now.y.toFixed(4));
      const settled = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001;
      raf = settled || !visible ? 0 : requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(step);
    };
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      target = {
        x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
        y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)),
      };
      el.classList.add("is-tilting");
      kick();
    };
    const onLeave = () => {
      target = { x: 0, y: 0 };
      el.classList.remove("is-tilting");
      kick();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(el);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

function Interfaces() {
  return (
    <span className="svc-web__stage">
      <span className="svc-web__stack">
        {/* Back plane: a website — browser chrome, a lit hero, a few lines of type. */}
        <span className="svc-web__plane svc-web__plane--site">
          <span className="svc-web__chrome">
            <i /> <i /> <i />
            <span className="svc-web__url" />
          </span>
          <span className="svc-web__hero-light" />
          <span className="svc-web__line svc-web__line--title" />
          <span className="svc-web__line svc-web__line--short" />
          <span className="svc-web__pill" />
        </span>

        {/* Middle plane: a CRM dashboard — sidebar, tiles, a bar chart. */}
        <span className="svc-web__plane svc-web__plane--crm">
          <span className="svc-web__side">
            <i /> <i /> <i /> <i />
          </span>
          <span className="svc-web__tiles">
            <i /> <i /> <i />
          </span>
          <span className="svc-web__bars">
            {BARS.map((h, i) => (
              <i key={i} style={{ "--h": `${h}%` }} />
            ))}
          </span>
        </span>

        {/* Front plane: a lead pipeline — three columns, one lead travelling across. */}
        <span className="svc-web__plane svc-web__plane--pipe">
          <span className="svc-web__cols">
            <span className="svc-web__col">
              <i className="svc-web__lead" /><i /><i />
            </span>
            <span className="svc-web__col">
              <i className="svc-web__slot" /><i />
            </span>
            <span className="svc-web__col">
              <i className="svc-web__slot" /><i />
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}

export default function SvcWebsiteCrm() {
  const frame = useRef(null);
  useTilt(frame);

  return (
    <section
      id="svc-website-crm"
      data-design-node="svc-website-crm"
      className="svc-web"
      aria-labelledby="svc-website-crm-title"
    >
      <div className="svc-web__light" aria-hidden="true">
        <span className="svc-web__bloom svc-web__bloom--violet" />
        <span className="svc-web__bloom svc-web__bloom--gold" />
      </div>

      <div className="svc-web__intro">
        <header className="svc-web__copy">
          <p className="svc-web__eyebrow">
            <span className="svc-web__index">02 /</span> Website &amp; CRM
          </p>
          <h2 id="svc-website-crm-title" className="svc-web__title">
            The internet doesn&rsquo;t need another boring website.
          </h2>
          <p className="svc-web__lede">
            We build immersive digital experiences that combine striking design, motion, 3D and
            purposeful functionality.
          </p>
        </header>

        <figure
          ref={frame}
          className="svc-web__media media-placeholder"
          aria-label="Image coming soon: interactive 3D website and CRM dashboard previews"
        >
          <span className="svc-web__scene" aria-hidden="true">
            <span className="svc-web__backlight" />
            <Interfaces />
          </span>
          <figcaption className="svc-web__caption" aria-hidden="true">
            Website &amp; CRM previews · coming soon
          </figcaption>
        </figure>
      </div>

      <div className="svc-web__build">
        <h3 className="svc-web__subtitle">What we build</h3>
        <ol className="svc-web__groups">
          {GROUPS.map((g, i) => (
            <li key={g.id} className="svc-web__group-item">
              <article className="svc-web__group" aria-labelledby={`svc-web-${g.id}`}>
                <span className="svc-web__group-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <h4 id={`svc-web-${g.id}`} className="svc-web__group-title">
                  {g.title}
                </h4>
                <ul className="svc-web__list">
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="svc-web__close">
        <p className="svc-web__statement">
          We don&rsquo;t build websites just to occupy a URL. We build digital experiences
          designed to make people stop, explore and act.
        </p>
        <a className="button svc-web__action" href="contact.html">
          Build Something Different
          <Arrow className="svc-web__arrow" />
        </a>
      </div>
    </section>
  );
}
