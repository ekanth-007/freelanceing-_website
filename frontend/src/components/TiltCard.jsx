import { useCallback, useRef } from "react";

export const MAX_TILT_DEG = 6;

export function clampTilt(value, maxDeg = MAX_TILT_DEG) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-maxDeg, Math.min(maxDeg, value));
}

export default function TiltCard({
  children,
  className = "",
  maxDeg = MAX_TILT_DEG,
}) {
  const ref = useRef(null);

  const handlePointerMove = useCallback(
    (event) => {
      if (event.pointerType === "touch") return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = clampTilt((px - 0.5) * 2 * maxDeg, maxDeg);
      const rotateX = clampTilt((0.5 - py) * 2 * maxDeg, maxDeg);
      node.style.setProperty("--tilt-rx", `${rotateX.toFixed(2)}deg`);
      node.style.setProperty("--tilt-ry", `${rotateY.toFixed(2)}deg`);
    },
    [maxDeg],
  );

  const handlePointerLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--tilt-rx", "0deg");
    node.style.setProperty("--tilt-ry", "0deg");
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card h-full ${className}`}
    >
      {children}
    </div>
  );
}
