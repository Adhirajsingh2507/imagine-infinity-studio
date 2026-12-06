import ServiceSheet from "./service-sheet.jsx";

// Services · 04 AI — copy: content/site-copy.md (word for word); layout: service-sheet.jsx.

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

export default function SvcAi() {
  return (
    <ServiceSheet
      id="svc-ai"
      pillar="ai"
      n="04"
      name="AI"
      title={
        <>
          Less repetitive work. <span className="gold">More intelligent action.</span>
        </>
      }
      intro="We build custom AI agents around the way your business operates — from answering customer queries to qualifying leads and automating workflows."
      subtitle="What we build"
      groups={GROUPS}
      statement="Every business operates differently. We design the solution around your requirements, integrations, safeguards and desired outcome."
      note={null}
      action="Build Your AI Solution"
      next={null}
    />
  );
}
