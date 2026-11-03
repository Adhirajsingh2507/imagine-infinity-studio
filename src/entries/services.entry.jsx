import { createRoot } from "react-dom/client";
import Placeholder from "./placeholder.jsx";

// The page agent creates src/pages/services.jsx; until then the skeleton renders a placeholder.
const pages = import.meta.glob("../pages/services.jsx", { eager: true });
const Page = pages["../pages/services.jsx"]?.default ?? (() => <Placeholder name="services" />);

createRoot(document.getElementById("root")).render(<Page />);
