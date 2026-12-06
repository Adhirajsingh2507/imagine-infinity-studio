import ServiceSheet from "./service-sheet.jsx";

// Services · 02 Website & CRM — copy: content/site-copy.md (word for word); layout: service-sheet.jsx.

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

export default function SvcWebsiteCrm() {
  return (
    <ServiceSheet
      id="svc-website-crm"
      pillar="website-crm"
      n="02"
      name="Website & CRM"
      title={
        <>
          The internet doesn&rsquo;t need <span className="gold">another boring website.</span>
        </>
      }
      intro="We build immersive digital experiences that combine striking design, motion, 3D and purposeful functionality."
      subtitle="What we build"
      groups={GROUPS}
      statement="We don’t build websites just to occupy a URL. We build digital experiences designed to make people stop, explore and act."
      note={null}
      action="Build Something Different"
      next={{ id: "svc-optimisation", name: "Optimisation" }}
    />
  );
}
