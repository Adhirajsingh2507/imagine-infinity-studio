import { createRoot } from "react-dom/client";
import Placeholder from "./placeholder.jsx";

// The page agent creates src/pages/home.jsx; until then the skeleton renders a placeholder.
const pages = import.meta.glob("../pages/home.jsx", { eager: true });
const Page = pages["../pages/home.jsx"]?.default ?? (() => <Placeholder name="home" />);

createRoot(document.getElementById("root")).render(<Page />);
