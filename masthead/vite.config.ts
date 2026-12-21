import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base: "./"` keeps the build portable: drop dist/ on any static host or open it from a subfolder.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
