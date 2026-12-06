import Space from "../sections/space.jsx";
import Cursor from "../sections/cursor.jsx";
import Chapters from "../sections/chapters.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import ServicesHero from "../sections/services-hero.jsx";
import SvcMarketing from "../sections/svc-marketing.jsx";
import SvcWebsiteCrm from "../sections/svc-website-crm.jsx";
import SvcOptimisation from "../sections/svc-optimisation.jsx";
import SvcAi from "../sections/svc-ai.jsx";
import ServicesCta from "../sections/services-cta.jsx";

// Services — hero, the four pillar sheets, the closing CTA, over the wireframe space.
// The only <h1> lives in services-hero.
const CHAPTERS = [{ id: "services-hero", label: "Overview" }, { id: "svc-marketing", label: "Marketing" }, { id: "svc-website-crm", label: "Website & CRM" }, { id: "svc-optimisation", label: "Optimisation" }, { id: "svc-ai", label: "AI" }, { id: "services-cta", label: "Talk" }];

export default function ServicesPage() {
  return (
    <>
      <Space />
      <Cursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="services" />
      <main id="main">
        <ServicesHero />
        <SvcMarketing />
        <SvcWebsiteCrm />
        <SvcOptimisation />
        <SvcAi />
        <ServicesCta />
      </main>
      <Chapters chapters={CHAPTERS} />
      <Footer current="services" />
    </>
  );
}
