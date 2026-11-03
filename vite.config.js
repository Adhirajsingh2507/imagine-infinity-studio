import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// Multi-page on purpose: weave renders and checks each page as its own <id>.html.
const pages = ["index", "services", "work", "about", "contact"];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@engine/math": resolve(import.meta.dirname, "engine/math/src/index.ts"),
      "@engine/render-webgl2": resolve(import.meta.dirname, "engine/render-webgl2/src/index.ts"),
    },
  },
  // assets/ is weave's (and the media's) folder, copied as-is by scripts/postbuild.mjs.
  publicDir: false,
  build: {
    assetsDir: "_app",
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])) },
  },
});
