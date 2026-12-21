import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts";
import "./templates/base.css";
import "./ui/app.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
