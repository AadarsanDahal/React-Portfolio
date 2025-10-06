import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// import App from "./App.jsx";
import PortfolioCLI from "./PortfolioCLI.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PortfolioCLI />
  </StrictMode>
);
