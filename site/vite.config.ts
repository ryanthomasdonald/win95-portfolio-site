import { rm } from "node:fs/promises";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Quake's commercial data (id's paks, the CD image) can sit in public/games/quake on a
 * developer's machine, ignored by git. Never let a build carry it to the live site.
 */
const withoutCommercialData = (): Plugin => ({
  name: "without-commercial-data",
  apply: "build",
  async closeBundle() {
    for (const dir of ["id1", "disc"]) await rm(`dist/games/quake/${dir}`, { recursive: true, force: true });
  },
});

export default defineConfig({
  // Relative base: the build works at a domain root, in a sub-folder, or as a static preview.
  base: "./",
  plugins: [react(), withoutCommercialData()],
});
