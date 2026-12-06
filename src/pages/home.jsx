import Opening from "../sections/opening.jsx";
import Space from "../sections/space.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import EarthFilm from "../sections/earth-film.jsx";
import HomeHero from "../sections/home-hero.jsx";
import Pillars from "../sections/pillars.jsx";
import SelectedWork from "../sections/selected-work.jsx";
import Difference from "../sections/difference.jsx";
import HomeCta from "../sections/home-cta.jsx";

// Home — opening (loader → gate → intro), then the Earth film, then the hero and the rest, all
// over the shared wireframe space (decisions §7). The only <h1> lives in home-hero.
export default function HomePage() {
  return (
    <>
      <Opening />
      <Space />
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
    </>
  );
}
