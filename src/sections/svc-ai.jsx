import "./svc-ai.css";

// Services · 04 — AI. "Services creates understanding."
// The mockup's Services board row for AI: a small "04 /" label, a thin-serif title and a short
// statement beside a frame lit in the pillar's own identity — intelligent agents and connected
// workflows. No footage has been supplied yet, so the frame is a labelled placeholder: a violet
// halo around a warm core (the agent) with nodes of light around it that wake one after the
// other (the workflow). Below, the three things we build, then the closing line and one action.
// All decoration is light (static radial gradients drifting on transform/opacity), aria-hidden.
const GROUPS = [
  {
    id: "voice",
    title: "AI Voice Agents",
    items: [
      "Inbound customer support and enquiry handling",
      "Outbound lead qualification and follow-ups",
      "Appointment scheduling and reminders",
      "Custom conversational workflows",
      "CRM-connected calling systems",
    ],
  },
  {
    id: "chat",
    title: "AI Chatbots",
    items: [
      "Website and WhatsApp conversational assistants",
      "Product and service enquiries",
      "Lead capture and qualification",
      "Customer support and FAQs",
      "Business-specific knowledge assistants",
    ],
  },
  {
    id: "agents",
    title: "Custom AI Agents & Automation",
    items: [
      "Agents tailored to specific business requirements",
      "Workflow and task automation",
      "CRM and third-party integrations",
      "Internal knowledge and information retrieval",
      "Multi-step agent workflows and business tools",
    ],
  },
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

export default function SvcAi() {
  return (
    <section id="svc-ai" data-design-node="svc-ai" className="svc-ai" aria-labelledby="svc-ai-title">
      <div className="svc-ai__light" aria-hidden="true">
        <span className="svc-ai__bloom svc-ai__bloom--violet" />
        <span className="svc-ai__bloom svc-ai__bloom--gold" />
      </div>

      <div className="svc-ai__intro">
        <header className="svc-ai__copy">
          <p className="svc-ai__eyebrow">
            <span className="svc-ai__index">04 /</span> AI
          </p>
          <h2 id="svc-ai-title" className="svc-ai__title">
            <span className="svc-ai__line">Less repetitive work.</span>{" "}
            <span className="svc-ai__line">More intelligent action.</span>
          </h2>
          <p className="svc-ai__lede">
            We build custom AI agents around the way your business operates — from answering
            customer queries to qualifying leads and automating workflows.
          </p>
        </header>

        <figure
          className="svc-ai__media media-placeholder"
          aria-label="Image coming soon: an AI agent demo and its connected workflows"
        >
          <span className="svc-ai__scene" aria-hidden="true">
            <span className="svc-ai__glow svc-ai__glow--halo" />
            <span className="svc-ai__glow svc-ai__glow--core" />
            <span className="svc-ai__glow svc-ai__glow--n1" />
            <span className="svc-ai__glow svc-ai__glow--n2" />
            <span className="svc-ai__glow svc-ai__glow--n3" />
            <span className="svc-ai__glow svc-ai__glow--n4" />
          </span>
          <figcaption className="svc-ai__caption" aria-hidden="true">
            AI agent &amp; workflow demo · coming soon
          </figcaption>
        </figure>
      </div>

      <div className="svc-ai__build">
        <h3 className="svc-ai__subtitle">What we build</h3>
        <ol className="svc-ai__groups">
          {GROUPS.map((g, i) => (
            <li key={g.id} className="svc-ai__group-item">
              <article className="svc-ai__group" aria-labelledby={`svc-ai-${g.id}`}>
                <span className="svc-ai__group-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /
                </span>
                <h4 id={`svc-ai-${g.id}`} className="svc-ai__group-title">
                  {g.title}
                </h4>
                <ul className="svc-ai__list">
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="svc-ai__close">
        <p className="svc-ai__statement">
          Every business operates differently. We design the solution around your requirements,
          integrations, safeguards and desired outcome.
        </p>
        <a className="button svc-ai__action" href="contact.html">
          Build Your AI Solution
          <Arrow className="svc-ai__arrow" />
        </a>
      </div>
    </section>
  );
}
