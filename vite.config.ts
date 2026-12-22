import { defineConfig } from "vite";

// Note: write `backdrop-filter` without a -webkit- twin in the CSS sources. The CSS minifier
// adds the prefix itself, but drops the unprefixed property when both are written by hand.
export default defineConfig({
  build: { target: "es2022", sourcemap: false },
});
