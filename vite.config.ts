import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function appRoutes(): Plugin {
  const handle = (req: { url?: string }, res: { statusCode: number; setHeader: (name: string, value: string) => void; end: () => void }, next: () => void) => {
    const raw = req.url || "/";
    const queryIndex = raw.indexOf("?");
    const pathname = queryIndex === -1 ? raw : raw.slice(0, queryIndex);
    const search = queryIndex === -1 ? "" : raw.slice(queryIndex);

    if (pathname === "/index2" || pathname === "/index2/" || pathname === "/index2.html") {
      res.statusCode = 302;
      res.setHeader("Location", `/${search}`);
      res.end();
      return;
    }

    if (pathname.startsWith("/index2/")) {
      res.statusCode = 302;
      res.setHeader("Location", `${pathname.slice("/index2".length)}${search}`);
      res.end();
      return;
    }

    if (pathname === "/classic" || pathname === "/classic/" || pathname === "/classic.html" || pathname.startsWith("/classic/")) {
      req.url = `/classic.html${search}`;
    }

    next();
  };

  return {
    name: "app-routes",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), appRoutes()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8080",
    },
  },
  preview: {
    proxy: {
      "/api": "http://127.0.0.1:8080",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(rootDir, "index.html"),
        classic: path.resolve(rootDir, "classic.html"),
        index2: path.resolve(rootDir, "index2.html"),
      },
    },
  },
});
