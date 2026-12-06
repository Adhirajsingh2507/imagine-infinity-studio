import CtaBlock from "./cta-block.jsx";

// Services · final call to action (copy unchanged).
export default function ServicesCta() {
  return (
    <CtaBlock
      id="services-cta"
      title={
        <>
          Have a <span className="gold">challenge</span> in mind?
        </>
      }
      line="Tell us what you’re trying to solve. We’ll explore the right way to build it."
      action="Let’s Talk"
      href="contact.html"
    />
  );
}
