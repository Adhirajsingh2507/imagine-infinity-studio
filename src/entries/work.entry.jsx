import { createRoot } from "react-dom/client";
import Placeholder from "./placeholder.jsx";

// The page agent creates src/pages/work.jsx; until then the skeleton renders a placeholder.
const pages = import.meta.glob("../pages/work.jsx", { eager: true });
const Page = pages["../pages/work.jsx"]?.default ?? (() => <Placeholder name="work" />);

createRoot(document.getElementById("root")).render(<Page />);
