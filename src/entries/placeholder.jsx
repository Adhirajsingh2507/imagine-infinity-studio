export default function Placeholder({ name }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main" data-placeholder>
        <h1>Imagine Infinity Studio — {name}</h1>
      </main>
    </>
  );
}
