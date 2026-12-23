import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { readdirSync } from "node:fs";
const backend = process.env.API_URL || "http://127.0.0.1:5100";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    fs: { allow: [".", "../content"] },
    proxy: { "/api": backend },
  },
  build: {
    rollupOptions: {
      input: readdirSync(".")
        .filter((file) => file.endsWith(".html"))
        .map((file) => resolve(file)),
    },
  },
});
