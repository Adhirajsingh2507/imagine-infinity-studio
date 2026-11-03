import { createRoot } from "react-dom/client";
import Placeholder from "./placeholder.jsx";

// The page agent creates src/pages/about.jsx; until then the skeleton renders a placeholder.
const pages = import.meta.glob("../pages/about.jsx", { eager: true });
const Page = pages["../pages/about.jsx"]?.default ?? (() => <Placeholder name="about" />);

createRoot(document.getElementById("root")).render(<Page />);
