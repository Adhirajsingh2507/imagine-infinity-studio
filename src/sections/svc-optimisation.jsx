import ServiceSheet from "./service-sheet.jsx";

// Services · 03 Optimisation — copy: content/site-copy.md (word for word); layout: service-sheet.jsx.

const GROUPS = [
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
  {
    id: "technical",
    title: "Technical & Content Optimisation",
    items: [
      "Website audits and technical fixes",
      "Search-intent and competitor research",
      "Content strategy and on-page optimisation",
      "Structured data and schema implementation",
      "Local SEO and business profile optimisation",
      "Performance, indexing and crawlability improvements",
    ],
  },
];

export default function SvcOptimisation() {
  return (
    <ServiceSheet
      id="svc-optimisation"
      pillar="optimisation"
      n="03"
      name="Optimisation"
      title={
        <>
          Don&rsquo;t just exist online. <span className="gold">Get discovered.</span>
        </>
      }
      intro="Your customers are searching on Google, asking AI assistants and exploring new ways to find businesses. We help your brand become easier to discover, understand and recommend."
      subtitle="How we optimise"
      groups={GROUPS}
      statement="The objective: help the right people find your brand when they’re looking for what you offer."
      note={"Visibility and recommendations depend on competition, relevance, platform behaviour and other factors; no ranking is guaranteed."}
      action="Make Your Brand More Discoverable"
      next={{ id: "svc-ai", name: "AI" }}
    />
  );
}
