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
    ? "border-[var(--pub-primary)]/50 bg-[var(--pub-surface)] shadow-[0_0_0_1px_var(--pub-primary-soft),var(--pub-shadow-card)]"
    : "border-[var(--pub-border)] bg-[var(--pub-surface)] shadow-[var(--pub-shadow-card)] hover:border-[var(--pub-border-strong)]";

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
