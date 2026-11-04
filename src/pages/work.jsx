import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import Soundtrack from "../sections/soundtrack.jsx";
import WorkHero from "../sections/work-hero.jsx";
import Projects from "../sections/projects.jsx";

// Work page — sections in brief order: work-hero, projects.
//
// Art Deco: each section brings its own mirrored composition — work-hero's stepped portal,
// sunburst and setback towers; projects' double-ruled stepped frame, fan crown, chevron rule and
// symmetrical panel wall — over the ink ground from styles/theme.css + styles/brand.css; the
// page adds no decoration of its own.
// The only <h1> lives in work-hero; projects uses <h2> and below.
export default function WorkPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="work" />
      <main id="main">
        <WorkHero />
        <Projects />
      </main>
      <Footer current="work" />
      <Soundtrack />
    </>
  );
}
