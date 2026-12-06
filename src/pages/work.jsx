import Space from "../sections/space.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import WorkHero from "../sections/work-hero.jsx";
import Projects from "../sections/projects.jsx";

// Work — hero and the project catalogue, over the wireframe space. The only <h1> is in work-hero.
export default function WorkPage() {
  return (
    <>
      <Space />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="work" />
      <main id="main">
        <WorkHero />
        <Projects />
      </main>
      <Footer current="work" />
    </>
  );
}
