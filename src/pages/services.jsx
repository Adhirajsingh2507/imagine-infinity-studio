import Space from "../sections/space.jsx";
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
export default function ServicesPage() {
  return (
    <>
      <Space />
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
      <Footer current="services" />
    </>
  );
}
