import TiltCard from "../TiltCard.jsx";

export default function Card({
  as: Component = "div",
  tilt = false,
  highlighted = false,
  className = "",
  children,
  ...props
}) {
  const surface = highlighted
    ? "border-black/40 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_18px_42px_-20px_rgba(0,0,0,0.18)]"
    : "border-black/12 bg-white hover:border-black/30";

  const cardNode = (
    <Component
      className={`rounded-2xl border transition-colors duration-200 motion-reduce:transition-none ${surface} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );

  if (tilt) {
    return <TiltCard>{cardNode}</TiltCard>;
  }
  return cardNode;
}
