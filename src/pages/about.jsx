import Space from "../sections/space.jsx";
import Cursor from "../sections/cursor.jsx";
import Chapters from "../sections/chapters.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import AboutHero from "../sections/about-hero.jsx";
import Philosophy from "../sections/philosophy.jsx";
import Founder from "../sections/founder.jsx";

// About — hero (scroll image sequence), philosophy, founder. The only <h1> is in about-hero.
const CHAPTERS = [{ id: "about-hero", label: "About" }, { id: "philosophy", label: "Philosophy" }, { id: "founder", label: "Founder" }];

export default function AboutPage() {
  return (
    <>
      <Space />
      <Cursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="about" />
      <main id="main">
        <AboutHero />
        <Philosophy />
        <Founder />
      </main>
      <Chapters chapters={CHAPTERS} />
      <Footer current="about" />
    </>
  );
}
