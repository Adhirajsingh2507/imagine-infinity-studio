// Headline reveal (decisions §8): splits a heading's text into words, each inside a mask, so
// the words rise into view one after another when the section reveals (see .w / .w__i in
// styles/brand.css). Elements inside (the gold key words) are kept and split too. The words
// stay real text, in order, so the heading reads normally to assistive tech.
import { Children, cloneElement, createElement as h, isValidElement } from "react";

export default function Split({ children }) {
  let n = 0;
  const walk = (node) =>
    Children.map(node, (c) => {
      if (typeof c === "string" || typeof c === "number") {
        return String(c)
          .split(/(\s+)/)
          .filter(Boolean)
          .map((w) => (/^\s+$/.test(w) ? " " : h("span", { className: "w" }, h("span", { className: "w__i", style: { "--w": n++ } }, w))));
      }
      if (isValidElement(c) && c.props.children != null) return cloneElement(c, undefined, walk(c.props.children));
      return c;
    });
  return walk(children);
}
