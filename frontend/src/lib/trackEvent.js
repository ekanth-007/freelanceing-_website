import { apiClient } from "./api.js";

/**
 * Privacy-safe conversion event helper.
 * Sends to Google Tag Manager (if loaded) and first-party analytics endpoint.
 * Never throws or blocks user navigation.
 */
export function trackConversionEvent(eventName, meta = {}) {
  if (typeof window === "undefined") return;
  const path = window.location.pathname || "/";
  if (path.startsWith("/admin")) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        page_path: path,
        ...meta,
      });
    }
  } catch {
    // Ignore analytics errors
  }

  try {
    const label = typeof meta.label === "string" ? meta.label.slice(0, 120) : "";
    const promise = apiClient.post("/public/analytics/track", {
      path,
      pageTitle: label ? `${document.title || path} [${label}]`.slice(0, 300) : document.title || path,
      referrer: document.referrer || "",
      eventType: eventName,
    });
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {});
    }
  } catch {
    // Ignore tracking failures
  }
}
