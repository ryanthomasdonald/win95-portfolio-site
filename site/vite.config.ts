import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base: the build works at a domain root, in a sub-folder, or as a static preview.
  base: "./",
  plugins: [react()],
});
