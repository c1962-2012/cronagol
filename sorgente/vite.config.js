import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// L'app è pubblicata su GitHub Pages in https://c1962-2012.github.io/cronagol/
export default defineConfig({
  base: "/cronagol/",
  plugins: [react()],
  server: { port: 5180 },
  build: { outDir: "dist", emptyOutDir: true },
});
