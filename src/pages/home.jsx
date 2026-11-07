import Opening from "../sections/opening.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import Soundtrack from "../sections/soundtrack.jsx";
import EarthFilm from "../sections/earth-film.jsx";
import HomeHero from "../sections/home-hero.jsx";
import Pillars from "../sections/pillars.jsx";
import SelectedWork from "../sections/selected-work.jsx";
import Difference from "../sections/difference.jsx";
import HomeCta from "../sections/home-cta.jsx";

// Home page — sections in brief order: opening, earth-film (decisions §2: the film comes
// first, the hero heading and buttons after it), home-hero, pillars, selected-work, difference,
// home-cta. The opening is a full-screen modal overlay (loader → gate → intro), so it sits
// outside <main>, ahead of everything else; it unmounts to a hidden node once the site is in
// (and is skipped entirely under navigator.webdriver).
//
// Art Deco: each section brings its own mirrored composition (double-ruled stepped frames,
// fan / chevron / sunburst ornament, faint mirrored star field) over the ink ground from
// styles/theme.css + styles/brand.css; the page adds no decoration of its own.
// The only <h1> lives in home-hero; pillars, selected-work, difference and home-cta use <h2>
// and below.
export default function HomePage() {
  return (
    <>
      <Opening />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="home" />
      <main id="main">
        <EarthFilm />
        <HomeHero />
        <Pillars />
        <SelectedWork />
        <Difference />
        <HomeCta />
      </main>
      <Footer current="home" />
      <Soundtrack />
    </>
  );
}
