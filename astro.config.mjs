// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));

// https://astro.build/config
export default defineConfig({
  // GitHub Pages project site: https://christosmuts.github.io/convert-files/
  site: "https://christosmuts.github.io",
  base: "/convert-files",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        // docmarrow and our code must share one pdfjs instance with workerSrc set at load.
        "pdfjs-dist/legacy/build/pdf.mjs": path.resolve(
          root,
          "src/lib/pdfjs-init.ts",
        ),
      },
    },
    worker: {
      format: "es",
    },
    optimizeDeps: {
      exclude: ["tesseract.js", "docmarrow"],
    },
  },
});
