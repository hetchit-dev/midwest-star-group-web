import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";
import path from "path";

// Plugin to dynamically generate manifest.json based on environment
function dynamicManifest() {
  return {
    name: "dynamic-manifest",
    generateBundle() {
      const isDev = process.env.NODE_ENV === "development";
      const manifestPath = path.resolve(__dirname, "public/manifest.json");
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

      // Update app name based on environment
      if (isDev) {
        manifest.name = "Midwest Star Group (Dev)";
        manifest.short_name = "Midwest Star Group (Dev)";
        // Update icon to dev version
        manifest.icons[0].src = "/midwest-star-group-logo-square-dev.png";
      } else {
        manifest.name = "Midwest Star Group";
        manifest.short_name = "Midwest Star Group";
        // Use prod icon
        manifest.icons[0].src = "/midwest-star-group-logo-square.png";
      }

      this.emitFile({
        type: "asset",
        fileName: "manifest.json",
        source: JSON.stringify(manifest, null, 2),
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), dynamicManifest()],
    base: "/",
  };
});
