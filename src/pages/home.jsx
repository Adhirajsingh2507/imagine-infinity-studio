import Opening from "../sections/opening.jsx";
import Space from "../sections/space.jsx";
import Cursor from "../sections/cursor.jsx";
import Chapters from "../sections/chapters.jsx";
import Marquee from "../sections/marquee.jsx";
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
const CHAPTERS = [{ id: "earth-film", label: "Film" }, { id: "home-hero", label: "Studio" }, { id: "pillars", label: "Pillars" }, { id: "selected-work", label: "Work" }, { id: "difference", label: "Difference" }, { id: "home-cta", label: "Start" }];

export default function HomePage() {
  return (
    <>
      <Opening />
      <Space />
      <Cursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="home" />
      <main id="main">
        <EarthFilm />
        <HomeHero />
        <Marquee />
        <Pillars />
        <SelectedWork />
        <Difference />
        <HomeCta />
      </main>
      <Chapters chapters={CHAPTERS} />
      <Footer current="home" />
    </>
  );
}
