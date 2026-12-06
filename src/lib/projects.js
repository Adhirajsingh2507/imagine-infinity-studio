// The five projects, shared by the home work strip (sections/selected-work.jsx) and the Work
// catalogue (sections/projects.jsx). No photos yet: each project has its own labelled plate —
// monogram, a line motif for its category, and the aspect ratio of the image to come.

import { createElement as h } from "react";
import "./projects.css";

export const FILTERS = [
  { id: "all", label: "All" },
  { id: "marketing", label: "Marketing" },
  { id: "website-crm", label: "Website & CRM" },
  { id: "optimisation", label: "Optimisation" },
  { id: "ai", label: "AI" },
];
export const PILLAR_LABEL = Object.fromEntries(FILTERS.map((f) => [f.id, f.label]));

export const FORMAT = [
  { title: "The Challenge", note: "what the business needed" },
  { title: "Our Approach", note: "the thinking" },
  { title: "The Execution", note: "the creative, marketing or technology delivered" },
  { title: "The Outcome", note: "verified results, where available" },
];

export const PROJECTS = [
  { id: "sajawat-jewellery", name: "Sajawat Jewellery", discipline: "Creative Campaigns & Digital Content", pillar: "marketing", media: "Sajawat Jewellery campaign footage", monogram: "SJ", motif: "gem", ratio: "4 / 5", ratioLabel: "4:5" },
  { id: "nav-shristi", name: "Nav Shristi", discipline: "Brand Storytelling & Social Media", pillar: "marketing", media: "Nav Shristi brand photography and social content", monogram: "NS", motif: "book", ratio: "1 / 1", ratioLabel: "1:1" },
  { id: "ornate-aura", name: "Ornate.Aura", discipline: "Visual Content & Brand Presentation", pillar: "marketing", media: "Ornate.Aura visual content", monogram: "OA", motif: "arch", ratio: "1 / 1", ratioLabel: "1:1" },
  { id: "website-projects", name: "Selected Website Projects", discipline: "Design & Development", pillar: "website-crm", media: "website project previews", monogram: "WEB", motif: "window", ratio: "16 / 10", ratioLabel: "16:10" },
  { id: "ai-automation", name: "AI & Automation Projects", discipline: "Working Demonstrations", pillar: "ai", media: "AI agent and automation demonstrations", monogram: "AI", motif: "network", ratio: "16 / 10", ratioLabel: "16:10" },
];

const MOTIFS = {
  gem: "M12 18 L19 9 H29 L36 18 L24 40 Z M12 18 H36 M19 9 L21 18 L24 40 M29 9 L27 18 L24 40",
  book: "M24 14 C18 10 11 10 6 12 V37 C11 35 18 35 24 39 C30 35 37 35 42 37 V12 C37 10 30 10 24 14 Z M24 14 V39 M11 18 H19 M11 23 H19 M29 18 H37 M29 23 H37",
  arch: "M9 40 V25 A15 15 0 0 1 39 25 V40 M16 40 V27 A8 8 0 0 1 32 27 V40 M5 40 H43",
  window: "M6 11 H42 V37 H6 Z M6 17 H42 M20 22 L15 27 L20 32 M28 22 L33 27 L28 32",
  network: "M24 9 L9 29 L24 40 L39 29 Z M24 9 V40 M9 29 H39",
};

export const indexOf = (p) => String(PROJECTS.indexOf(p) + 1).padStart(2, "0");

/** The project's placeholder plate, at its future image's ratio. */
export function ProjectPlate({ project, className = "" }) {
  return h(
    "figure",
    {
      className: `project-plate media-placeholder ${className}`,
      style: { "--ratio": project.ratio },
      "aria-label": `Image coming soon: ${project.media}`,
    },
    h("svg", { className: "project-plate__motif", viewBox: "0 0 48 48", "aria-hidden": "true", focusable: "false" }, h("path", { d: MOTIFS[project.motif] })),
    h("span", { className: "project-plate__mono", "aria-hidden": "true" }, project.monogram),
    h("figcaption", { className: "project-plate__cap", "aria-hidden": "true" }, h("span", null, `No. ${indexOf(project)}`), h("span", null, `Image coming soon · ${project.ratioLabel}`)),
  );
}
