import CtaBlock from "./cta-block.jsx";

// Home · final call to action (copy unchanged).
export default function HomeCta() {
  return (
    <CtaBlock
      id="home-cta"
      title={
        <>
          Your next big move starts with <span className="gold">an idea.</span>
        </>
      }
      line="Let’s turn it into something real."
      action="Start a Project"
      href="contact.html"
    />
  );
}
