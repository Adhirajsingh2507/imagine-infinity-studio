import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import Soundtrack from "../sections/soundtrack.jsx";
import ContactHero from "../sections/contact-hero.jsx";
import Enquiry from "../sections/enquiry.jsx";

// Contact page — "Contact creates action". Sections in brief order: contact-hero, enquiry.
//
// The ground and the aurora light come from styles/theme.css + styles/brand.css (body
// background) and each section's own static blooms; the page adds no decoration of its own.
// Each section carries its own mirrored Art Deco framing (stepped double-rule frames, fans,
// sunbursts). The only <h1> lives in contact-hero; enquiry uses <h2> and below.
export default function ContactPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="contact" />
      <main id="main">
        <ContactHero />
        <Enquiry />
      </main>
      <Footer current="contact" />
      <Soundtrack />
    </>
  );
}
