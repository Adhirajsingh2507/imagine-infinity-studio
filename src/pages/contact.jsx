import Space from "../sections/space.jsx";
import Nav from "../sections/nav.jsx";
import Footer from "../sections/footer.jsx";
import ContactHero from "../sections/contact-hero.jsx";
import Enquiry from "../sections/enquiry.jsx";

// Contact — hero (Kolkata still, the four invitations) and the enquiry form. The only <h1> is in
// contact-hero.
export default function ContactPage() {
  return (
    <>
      <Space />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav current="contact" />
      <main id="main">
        <ContactHero />
        <Enquiry />
      </main>
      <Footer current="contact" />
    </>
  );
}
