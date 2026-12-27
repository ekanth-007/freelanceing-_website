import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("The application root element is missing.");
}

if (rootElement.dataset.siteOrigin) {
  globalThis.__PUBLIC_SITE_URL__ = rootElement.dataset.siteOrigin;
}

const tree = (
  <StrictMode>
    <App />
  </StrictMode>
);

const currentPath = typeof window !== "undefined" ? (window.location.pathname.replace(/\/$/, "") || "/") : "/";
const prerenderedRoute = (rootElement.dataset.prerenderedRoute || "").replace(/\/$/, "") || "/";
const canHydrate = rootElement.dataset.prerendered === "true" && currentPath === prerenderedRoute;

if (canHydrate) {
  hydrateRoot(rootElement, tree);
} else {
  createRoot(rootElement).render(tree);
}
