import { forwardRef } from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-black text-white shadow-[0_10px_28px_-10px_rgba(0,0,0,0.35)] hover:bg-[#262626] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
  secondary:
    "border border-black/25 bg-white text-black hover:border-black/60 hover:bg-[#f2f2f2] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
  ghost:
    "text-[#404040] hover:bg-[#f2f2f2] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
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
