import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { seo } from "./scripts/seo.ts";

export default defineConfig(({ mode }) => {
  // The single .env file lives at the repository root.
  const envDir = fileURLToPath(new URL("..", import.meta.url));
  const env = loadEnv(mode, envDir, "");
  return {
    envDir,
    plugins: [react(), tailwindcss(), seo(env.VITE_SITE_URL)],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    server: {
      port: 5173,
      proxy: { "/api": { target: env.DEV_API_PROXY || "http://127.0.0.1:4000", changeOrigin: true } },
    },
    build: { target: "es2022", chunkSizeWarningLimit: 1000 },
  };
});
