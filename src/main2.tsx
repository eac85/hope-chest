import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import FancyApp from "./fancy/FancyApp";
import { LookProvider } from "./look";
import { StoreProvider } from "./store";
import "./index.css";
import "./fancy.css";

document.title = "hope chest";

const path = window.location.pathname;
const legacy =
  path === "/index2" ||
  path === "/index2/" ||
  path === "/index2.html" ||
  path.startsWith("/index2/");

if (legacy) {
  const next = path.replace(/^\/index2\.html$/, "/").replace(/^\/index2(?=\/|$)/, "") || "/";
  window.location.replace(`${next}${window.location.search}${window.location.hash}`);
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter>
        <StoreProvider>
          <LookProvider look="fancy">
            <FancyApp />
          </LookProvider>
        </StoreProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
