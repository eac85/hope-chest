import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function index2Fallback(): Plugin {
  const rewrite = (url = "") => {
    if (url === "/index2" || url.startsWith("/index2/") || url.startsWith("/index2?")) {
      return "/index2.html";
    }
    return url;
  };

  return {
    name: "index2-fallback",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewrite(req.url);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewrite(req.url);
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), index2Fallback()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(rootDir, "index.html"),
        fancy: path.resolve(rootDir, "index2.html"),
      },
    },
  },
});
