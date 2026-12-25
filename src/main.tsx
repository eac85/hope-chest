import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LookProvider } from "./look";
import { StoreProvider } from "./store";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <LookProvider look="plain">
          <App />
        </LookProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
);
