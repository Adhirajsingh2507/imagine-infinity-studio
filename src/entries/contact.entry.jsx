import { createRoot } from "react-dom/client";
import Placeholder from "./placeholder.jsx";

// The page agent creates src/pages/contact.jsx; until then the skeleton renders a placeholder.
const pages = import.meta.glob("../pages/contact.jsx", { eager: true });
const Page = pages["../pages/contact.jsx"]?.default ?? (() => <Placeholder name="contact" />);

createRoot(document.getElementById("root")).render(<Page />);
