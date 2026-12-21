import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "spa-404-fallback",
      closeBundle() {
        const dist = path.resolve("dist");
        const index = path.join(dist, "index.html");
        if (fs.existsSync(index)) {
          fs.copyFileSync(index, path.join(dist, "404.html"));
        }
      },
    },
  ],
});
