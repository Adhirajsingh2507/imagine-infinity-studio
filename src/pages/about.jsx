import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import AboutHero from "../sections/about-hero.jsx";
import Philosophy from "../sections/philosophy.jsx";
import Founder from "../sections/founder.jsx";

// About page — sections in brief order: about-hero, philosophy, founder.
// The ground and the aurora light come from styles/theme.css + styles/brand.css (body
// background) and each section's own static blooms; the page adds no decoration of its own.
//
// The soundtrack is built by its own task. Until it exists the page must still build, so it is
// picked up optionally (same pattern as src/entries/*.entry.jsx).
const shared = import.meta.glob("../sections/soundtrack.jsx", { eager: true });
const Soundtrack = shared["../sections/soundtrack.jsx"]?.default ?? null;

export default function AboutPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="about" />
      <main id="main">
        <AboutHero />
        <Philosophy />
        <Founder />
      </main>
      <Footer current="about" />
      {Soundtrack && <Soundtrack />}
    </>
  );
}
