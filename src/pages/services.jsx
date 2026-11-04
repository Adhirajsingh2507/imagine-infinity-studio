import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import Soundtrack from "../sections/soundtrack.jsx";
import ServicesHero from "../sections/services-hero.jsx";
import SvcMarketing from "../sections/svc-marketing.jsx";
import SvcWebsiteCrm from "../sections/svc-website-crm.jsx";
import SvcOptimisation from "../sections/svc-optimisation.jsx";
import SvcAi from "../sections/svc-ai.jsx";
import ServicesCta from "../sections/services-cta.jsx";

// Services page — sections in brief order: services-hero, svc-marketing, svc-website-crm,
// svc-optimisation, svc-ai, services-cta.
//
// The ground and the aurora light come from styles/theme.css + styles/brand.css (body
// background) and each section's own static blooms; the page adds no decoration of its own.
// The only <h1> lives in services-hero; every pillar section uses <h2> and below.
export default function ServicesPage() {
  return (
    <>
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
      <Soundtrack />
    </>
  );
}
