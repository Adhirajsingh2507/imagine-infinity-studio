import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import Soundtrack from "../sections/soundtrack.jsx";
import AboutHero from "../sections/about-hero.jsx";
import Philosophy from "../sections/philosophy.jsx";
import Founder from "../sections/founder.jsx";

// About page — sections in brief order: about-hero, philosophy, founder.
//
// Art Deco: each section brings its own mirrored composition (double-ruled stepped frames,
// fan / chevron / sunburst ornament, faint mirrored star field) over the midnight ground from
// styles/theme.css + styles/brand.css; the page adds no decoration of its own.
// The only <h1> lives in about-hero; philosophy and founder use <h2> and below.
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
      <Soundtrack />
    </>
  );
}
