import "./difference.css";

// Home · Section 4 — The Difference.
// One quiet column of copy over a low horizon of light (the "curve"), with the three
// disciplines the copy names set on a gently rising line beneath it — the mockup's
// "Infinity Advantage" strip. The light is the only decorative device.
const DISCIPLINES = [
  { id: "creative", label: "Creative execution", icon: CreativeIcon },
  { id: "engineering", label: "Digital engineering", icon: EngineeringIcon },
  { id: "automation", label: "Intelligent automation", icon: AutomationIcon },
];

export default function Difference() {
  return (
    <section id="difference" data-design-node="difference" className="difference" aria-labelledby="difference-title">
      <div className="difference__light" aria-hidden="true">
        <span className="difference__bloom difference__bloom--horizon" />
        <span className="difference__bloom difference__bloom--gold" />
      </div>

      <div className="difference__copy">
        <p className="difference__eyebrow">Not built to follow the curve.</p>
        <h2 id="difference-title" className="difference__title">Built to move beyond it.</h2>
        <p className="difference__body">
          We bring creative execution, digital engineering and intelligent automation together
          under one roof.
        </p>
        <p className="difference__body">
          No disconnected efforts. No unnecessary complexity. Just ideas and systems built around
          what your business needs next.
        </p>
      </div>

      <ul className="difference__roof">
        {DISCIPLINES.map(({ id, label, icon: Icon }) => (
          <li key={id} className="difference__item">
            <Icon />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 1.5px line icons, low contrast, decorative. */
function Svg({ children }) {
  return (
    <svg
      className="difference__icon"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function CreativeIcon() {
  // An aperture: the lens behind the footage.
  return (
    <Svg>
      <circle cx="16" cy="16" r="11" />
      <path d="M16 5l4.5 9M27 16l-9.5 2.5M21.5 25.5L14 19M8.5 23.5L12 14.5M7 9.5l9 2" />
    </Svg>
  );
}

function EngineeringIcon() {
  // Stacked layers: interfaces built on systems.
  return (
    <Svg>
      <path d="M16 5l11 6-11 6-11-6 11-6z" />
      <path d="M5 16l11 6 11-6" />
      <path d="M5 21l11 6 11-6" />
    </Svg>
  );
}

function AutomationIcon() {
  // Connected nodes: agents and workflows.
  return (
    <Svg>
      <circle cx="8" cy="9" r="2.5" />
      <circle cx="24" cy="9" r="2.5" />
      <circle cx="16" cy="23" r="2.5" />
      <path d="M10.5 9h11M9.3 11.2l5.4 9.6M22.7 11.2l-5.4 9.6" />
    </Svg>
  );
}
