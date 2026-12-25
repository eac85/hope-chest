import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import FancyApp from "./fancy/FancyApp";
import { LookProvider } from "./look";
import { StoreProvider } from "./store";
import "./index.css";
import "./fancy.css";

document.title = "hope chest";

if (window.location.pathname.endsWith("/index2.html") || window.location.pathname === "/index2.html") {
  window.location.replace(`/index2${window.location.search}${window.location.hash}`);
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter basename="/index2">
        <StoreProvider>
          <LookProvider look="fancy">
            <FancyApp />
          </LookProvider>
        </StoreProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
