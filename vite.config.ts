import { buildRainySeedWorld } from "./src/rainy_world_seed";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "boro-public-city",
      apply: "build",
      generateBundle() {
        const city = buildRainySeedWorld();
        this.emitFile({
          type: "asset", fileName: "city.json",
          source: JSON.stringify({ ...city, myCreationId: null }),
        });
      },
    },
  ],
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    target: "es2022",
    emptyOutDir: true,
  },
});
