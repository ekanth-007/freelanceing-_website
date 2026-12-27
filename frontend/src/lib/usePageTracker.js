import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { apiClient } from "./api.js";

export function usePageTracker() {
  const location = useLocation();
  const lastTracked = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentPath = location.pathname;
    if (lastTracked.current === currentPath || currentPath.startsWith("/admin")) return;
    lastTracked.current = currentPath;

    const timeout = setTimeout(() => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_path: currentPath,
          page_title: document.title || currentPath,
          page_location: window.location.href,
        });
      }

      try {
        const trackPromise = apiClient.post("/public/analytics/track", {
          path: currentPath,
          pageTitle: document.title || currentPath,
          referrer: document.referrer || "",
        });
        if (trackPromise && typeof trackPromise.catch === "function") {
          trackPromise.catch(() => {
            // Silently ignore tracking failures to protect user experience
          });
        }
      } catch {
        // Silently ignore synchronous errors in tracking
      }
    }, 200);

    return () => clearTimeout(timeout);
  }, [location.pathname]);
}
