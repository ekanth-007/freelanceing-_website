import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SectionHeading({
  title,
  description,
  eyebrow,
  linkTo,
  linkLabel,
  align = "left",
  className = "",
}) {
  const centered = align === "center";
  return (
    <div
      className={`mb-10 flex flex-col gap-4 ${
        centered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between"
      } ${className}`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-sm font-medium tracking-wide text-[#525252]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-black sm:text-[32px]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base leading-7 text-[#525252]">
            {description}
          </p>
        )}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex shrink-0 items-center gap-1.5 text-base font-medium text-[#262626] transition-colors motion-reduce:transition-none hover:text-black"
        >
          {linkLabel || "View all"}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
