import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { AppStore } from "./store";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("找不到根節點");

const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

createRoot(root).render(
  <StrictMode>
    <AppStore>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </AppStore>
  </StrictMode>,
);
