import { useEffect, useRef } from "react";

export default function TurnstileWidget({ siteKey, action, onToken, onError, resetKey }) {
  const container = useRef(null);

  useEffect(() => {
    let widgetId;
    let active = true;
    const render = () => {
      if (!active || !window.turnstile || !container.current || widgetId) return;
      widgetId = window.turnstile.render(container.current, {
        sitekey: siteKey,
        action,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": onError,
      });
    };
    let script = document.querySelector("script[data-turnstile-widget]");
    if (window.turnstile) {
      render();
    } else {
      if (!script) {
        script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstileWidget = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
      script.addEventListener("error", onError);
    }
    return () => {
      active = false;
      if (script) {
        script.removeEventListener("load", render);
        script.removeEventListener("error", onError);
      }
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, action, onToken, onError, resetKey]);

  return <div ref={container} aria-label="Spam protection challenge" />;
}
