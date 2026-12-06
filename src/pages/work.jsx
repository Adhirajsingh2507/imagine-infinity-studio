import Space from "../sections/space.jsx";
import Cursor from "../sections/cursor.jsx";
import Chapters from "../sections/chapters.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import WorkHero from "../sections/work-hero.jsx";
import Projects from "../sections/projects.jsx";

// Work — hero and the project catalogue, over the wireframe space. The only <h1> is in work-hero.
const CHAPTERS = [{ id: "work-hero", label: "Index" }, { id: "projects", label: "Projects" }];

export default function WorkPage() {
  return (
    <>
      <Space />
      <Cursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="work" />
      <main id="main">
        <WorkHero />
        <Projects />
      </main>
      <Chapters chapters={CHAPTERS} />
      <Footer current="work" />
    </>
  );
}
