import ServiceSheet from "./service-sheet.jsx";

// Services · 01 Marketing — copy: content/site-copy.md (word for word); layout: service-sheet.jsx.

const GROUPS = [
  {
    id: "strategy",
    title: "Strategy & Social Media",
    items: [
      "Social media strategy and management",
      "Content calendars and campaign planning",
      "Platform-specific content for Instagram, Facebook and LinkedIn",
      "Community management and brand communication",
    ],
  },
  {
    id: "production",
    title: "Film, Shoot & Production",
    items: [
      "Professional photography and videography",
      "Brand films, commercials and product shoots",
      "Reels, short-form video and long-form editing",
      "On-location and studio production",
    ],
  },
  {
    id: "design",
    title: "Design & Motion",
    items: [
      "Brand creatives and graphic design",
      "Campaign design and advertising assets",
      "Motion graphics, animation and visual effects",
      "Promotional videos and creative storytelling",
    ],
  },
  {
    id: "performance",
    title: "Performance & Influence",
    items: [
      "Paid social and performance marketing",
      "Influencer marketing and creator collaborations",
      "Campaign planning, targeting and optimisation",
      "Lead-generation campaigns and reporting",
    ],
  },
];

export default function SvcMarketing() {
  return (
    <ServiceSheet
      id="svc-marketing"
      pillar="marketing"
      n="01"
      name="Marketing"
      title={
        <>
          Make your brand <span className="gold">impossible to ignore.</span>
        </>
      }
      intro="We combine strategy, creative production and digital distribution to help brands capture attention and turn it into opportunity."
      subtitle="What we do"
      groups={GROUPS}
      statement="More than content. A complete creative and marketing operation."
      note={null}
      action="Discuss Your Marketing Goals"
      next={{ id: "svc-website-crm", name: "Website & CRM" }}
    />
  );
}
