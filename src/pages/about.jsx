import Space from "../sections/space.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import AboutHero from "../sections/about-hero.jsx";
import Philosophy from "../sections/philosophy.jsx";
import Founder from "../sections/founder.jsx";

// About — hero (scroll image sequence), philosophy, founder. The only <h1> is in about-hero.
export default function AboutPage() {
  return (
    <>
      <Space />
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
    </>
  );
}
