import ContactHero from "../sections/contact-hero.jsx";
import Enquiry from "../sections/enquiry.jsx";

// Contact page — "Contact creates action". Sections in brief order: contact-hero, enquiry.
// The ground and the aurora light come from styles/theme.css + styles/brand.css (body
// background) and each section's own static blooms; the page adds no decoration of its own.
//
// The shared nav, footer and soundtrack are built by their own tasks. Until they exist the page
// must still build, so they are picked up optionally (same pattern as src/entries/*.entry.jsx).
const shared = import.meta.glob(["../sections/nav.jsx", "../sections/footer.jsx", "../sections/soundtrack.jsx"], {
  eager: true,
});
const pick = (name) => shared[`../sections/${name}.jsx`]?.default ?? null;
const Nav = pick("nav");
const Footer = pick("footer");
const Soundtrack = pick("soundtrack");

export default function ContactPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {Nav && <Nav current="contact" />}
      <main id="main">
        <ContactHero />
        <Enquiry />
      </main>
      {Footer && <Footer />}
      {Soundtrack && <Soundtrack />}
    </>
  );
}
