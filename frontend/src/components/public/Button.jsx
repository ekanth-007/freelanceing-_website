import { forwardRef } from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--pub-primary)] text-[var(--pub-primary-ink)] shadow-[var(--pub-shadow-cta)] hover:bg-[var(--pub-primary-hover)] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pub-primary)]",
  secondary:
    "border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] text-[var(--pub-ink)] hover:border-[var(--pub-primary)] hover:bg-[var(--pub-surface-subtle)] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pub-primary)]",
  ghost:
    "text-[var(--pub-ink-2)] hover:bg-[var(--pub-surface-subtle)] hover:text-[var(--pub-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pub-primary)]",
  navy:
    "bg-[var(--pub-navy)] text-white shadow-sm hover:opacity-92 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pub-primary)]",
};

const SIZE_CLASSES = {
  xs: "min-h-9 px-4 py-1.5 text-xs",
  sm: "min-h-10 px-5 py-2 text-sm",
  md: "min-h-12 px-6 py-3 text-base",
  lg: "min-h-[52px] px-7 py-3.5 text-base",
};

const SHAPE_CLASSES = {
  pill: "rounded-full",
  rounded: "rounded-xl",
};

const Button = forwardRef(function Button(
  {
    as: Component = "button",
    variant = "primary",
    size = "md",
    shape = "pill",
    className = "",
    children,
    ...props
  },
  ref,
) {
  return (
    <Component
      ref={ref}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${SHAPE_CLASSES[shape] || SHAPE_CLASSES.pill} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
});

export default Button;
