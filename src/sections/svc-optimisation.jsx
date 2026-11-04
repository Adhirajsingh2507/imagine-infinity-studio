import "./svc-optimisation.css";

// Services · 03 — Optimisation. "Services creates understanding."
// The mockup's Services board row for Optimisation: a small "03 /" label, a thin-serif title and
// a short statement beside a frame lit in the pillar's own identity — visualised networks of
// discovery. No imagery has been supplied yet, so the frame is a labelled placeholder: a faint
// network of points of light, a few paths that brighten one after another as they converge on a
// single warm node (the brand being found), and a slow violet search light passing over it.
// Below, the three ways we optimise and the technical groundwork, then the objective, the
// required no-guarantee note and one action.
// All decoration is light (static gradients drifting on transform/opacity), aria-hidden.
const METHODS = [
  {
    id: "seo",
    short: "SEO",
    title: "Search Engine Optimisation",
    body:
      "Improve your visibility in organic search through technical SEO, keyword research, content, on-page optimisation and site structure.",
  },
  {
    id: "geo",
    short: "GEO",
    title: "Generative Engine Optimisation",
    body:
      "Strengthen your brand's visibility across generative AI experiences through useful content, clear brand information and credible digital references.",
  },
  {
    id: "aeo",
    short: "AEO",
    title: "Answer Engine Optimisation",
    body:
      "Structure content so search engines and answer engines can better understand your expertise and surface relevant answers.",
  },
];

const TECHNICAL = [
  "Website audits and technical fixes",
  "Search-intent and competitor research",
  "Content strategy and on-page optimisation",
  "Structured data and schema implementation",
  "Local SEO and business profile optimisation",
  "Performance, indexing and crawlability improvements",
];

// The network in the frame (viewBox 400 × 300). `hub` is the brand being discovered; the
// `path` edges are the routes that light up towards it.
const NODES = {
  a: [40, 72], b: [96, 150], c: [58, 236], d: [150, 96], e: [174, 204], hub: [232, 146],
  g: [276, 58], h: [304, 196], i: [246, 258], j: [354, 108], k: [362, 242], l: [118, 34],
};
const EDGES = [
  ["a", "l"], ["a", "b"], ["b", "d"], ["b", "c"], ["b", "e"], ["l", "g"], ["e", "i"],
  ["g", "j"], ["h", "k"], ["i", "k"], ["j", "h"], ["d", "g"], ["c", "i"], ["hub", "i"],
];
// Three searches converging on the hub, each lit in turn.
const PATHS = [
  [["c", "e"], ["e", "hub"]],
  [["a", "d"], ["d", "hub"]],
  [["k", "h"], ["h", "hub"]],
];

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

const Edge = ({ from, to, className }) => {
  const [x1, y1] = NODES[from];
  const [x2, y2] = NODES[to];
  return <line className={className} x1={x1} y1={y1} x2={x2} y2={y2} />;
};

function Network() {
  const pathNodes = new Set(PATHS.flat(2));
  return (
    <svg
      className="svc-opt__network"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="svc-opt-glow-violet">
          <stop offset="0%" stopColor="#7C4DFF" stopOpacity="0.75" />
          <stop offset="30%" stopColor="#7C4DFF" stopOpacity="0.4" />
          <stop offset="62%" stopColor="#7C4DFF" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#7C4DFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="svc-opt-glow-gold">
          <stop offset="0%" stopColor="#E8B98A" stopOpacity="0.85" />
          <stop offset="28%" stopColor="#E8B98A" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#E8B98A" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#E8B98A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="svc-opt__edges">
        {EDGES.map(([f, t]) => (
          <Edge key={`${f}-${t}`} from={f} to={t} />
        ))}
      </g>

      {PATHS.map((path, p) => (
        <g key={p} className={`svc-opt__route svc-opt__route--${p + 1}`}>
          {path.map(([f, t]) => (
            <Edge key={`${f}-${t}`} from={f} to={t} />
          ))}
        </g>
      ))}

      {Object.entries(NODES).map(([id, [x, y]]) => {
        if (id === "hub") return null;
        const lit = pathNodes.has(id);
        return (
          <g key={id} className={lit ? "svc-opt__node svc-opt__node--lit" : "svc-opt__node"}>
            <circle cx={x} cy={y} r={lit ? 14 : 9} fill="url(#svc-opt-glow-violet)" />
            <circle className="svc-opt__dot" cx={x} cy={y} r={lit ? 1.8 : 1.3} />
          </g>
        );
      })}

      <g className="svc-opt__hub">
        <circle cx={NODES.hub[0]} cy={NODES.hub[1]} r="58" fill="url(#svc-opt-glow-violet)" opacity="0.55" />
        <circle cx={NODES.hub[0]} cy={NODES.hub[1]} r="30" fill="url(#svc-opt-glow-gold)" />
        <circle className="svc-opt__hub-dot" cx={NODES.hub[0]} cy={NODES.hub[1]} r="2.6" />
      </g>
    </svg>
  );
}

export default function SvcOptimisation() {
  return (
    <section
      id="svc-optimisation"
      data-design-node="svc-optimisation"
      className="svc-opt"
      aria-labelledby="svc-optimisation-title"
    >
      <div className="svc-opt__light" aria-hidden="true">
        <span className="svc-opt__bloom svc-opt__bloom--violet" />
        <span className="svc-opt__bloom svc-opt__bloom--gold" />
      </div>

      <div className="svc-opt__intro">
        <header className="svc-opt__copy">
          <p className="svc-opt__eyebrow">
            <span className="svc-opt__index">03 /</span> Optimisation
          </p>
          <h2 id="svc-optimisation-title" className="svc-opt__title">
            <span className="svc-opt__line">Don&rsquo;t just exist online.</span>{" "}
            <span className="svc-opt__line">Get discovered.</span>
          </h2>
          <p className="svc-opt__lede">
            Your customers are searching on Google, asking AI assistants and exploring new ways to
            find businesses. We help your brand become easier to discover, understand and
            recommend.
          </p>
        </header>

        <figure
          className="svc-opt__media media-placeholder"
          aria-label="Image coming soon: a visualised network of search and AI discovery"
        >
          <span className="svc-opt__scene" aria-hidden="true">
            <span className="svc-opt__search" />
            <Network />
          </span>
          <figcaption className="svc-opt__caption" aria-hidden="true">
            Discovery network visual · coming soon
          </figcaption>
        </figure>
      </div>

      <div className="svc-opt__how">
        <h3 className="svc-opt__subtitle">How we optimise</h3>
        <ol className="svc-opt__methods">
          {METHODS.map((m, i) => (
            <li key={m.id} className="svc-opt__method-item">
              <article className="svc-opt__method" aria-labelledby={`svc-opt-${m.id}`}>
                <span className="svc-opt__method-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <h4 id={`svc-opt-${m.id}`} className="svc-opt__method-title">
                  <span className="svc-opt__acronym">{m.short}</span>
                  <span className="svc-opt__method-name">
                    <span className="svc-opt__sr"> — </span>
                    {m.title}
                  </span>
                </h4>
                <p className="svc-opt__method-body">{m.body}</p>
              </article>
            </li>
          ))}
        </ol>

        <article className="svc-opt__technical" aria-labelledby="svc-opt-technical">
          <span className="svc-opt__method-index" aria-hidden="true">
            04 /
          </span>
          <h4 id="svc-opt-technical" className="svc-opt__technical-title">
            Technical &amp; Content Optimisation
          </h4>
          <ul className="svc-opt__list">
            {TECHNICAL.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <div className="svc-opt__close">
        <div className="svc-opt__close-copy">
          <p className="svc-opt__statement">
            The objective: help the right people find your brand when they&rsquo;re looking for
            what you offer.
          </p>
          <p className="svc-opt__note">
            Visibility and recommendations depend on competition, relevance, platform behaviour
            and other factors; no ranking is guaranteed.
          </p>
        </div>
        <a className="button svc-opt__action" href="contact.html">
          Make Your Brand More Discoverable
          <Arrow className="svc-opt__arrow" />
        </a>
      </div>
    </section>
  );
}
