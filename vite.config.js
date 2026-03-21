import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  return {
    plugins: [react(), tailwindcss()],
    // Only apply the sub-path during the 'build' command
    base: command === "build" ? "/midwest-start-group-web/" : "/",
  };
});
