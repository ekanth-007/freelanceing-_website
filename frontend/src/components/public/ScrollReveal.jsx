import { useEffect, useRef, useState } from "react";

export default function ScrollReveal({ children, className = "", delayMs = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return undefined;
    if (
      typeof window.IntersectionObserver !== "function" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      setVisible(true);
      return undefined;
    }

    // If element is already in or above the viewport on mount, never hide it.
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      setVisible(true);
      return undefined;
    }

    setVisible(false);
    const fallbackTimer = window.setTimeout(() => setVisible(true), 600);
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          window.clearTimeout(fallbackTimer);
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -12px 0px" },
    );
    observer.observe(node);
    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
