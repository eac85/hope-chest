import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LookProvider } from "./look";
import { StoreProvider } from "./store";
import "./index.css";

if (window.location.pathname === "/classic.html") {
  window.location.replace(`/classic${window.location.search}${window.location.hash}`);
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter basename="/classic">
        <StoreProvider>
          <LookProvider look="plain">
            <App />
          </LookProvider>
        </StoreProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
