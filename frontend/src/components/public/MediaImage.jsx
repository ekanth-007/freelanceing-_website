import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";
import { publicMediaUrl } from "../../lib/api.js";

export default function MediaImage({
  id,
  alt,
  className = "",
  priority = false,
  width,
  height,
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [id]);

  if (!id || failed) {
    return (
      <div
        className={`grid place-items-center border border-[var(--pub-border)] bg-[var(--pub-surface-subtle)] text-[var(--pub-muted)] ${className}`}
        aria-hidden="true"
      >
        <Code2 size={24} />
      </div>
    );
  }
  const resolvedSrc = publicMediaUrl(id);
  const imgProps = {
    src: resolvedSrc,
    alt: alt || "Eknath Changade, Freelance Java & React Developer",
    width,
    height,
    loading: priority ? "eager" : "lazy",
    decoding: "async",
    fetchPriority: priority ? "high" : "auto",
    onError: () => setFailed(true),
    className: `object-cover ${className}`,
  };
  if (id === "/profile.jpg") {
    return (
      <picture className="contents">
        <source srcSet="/profile.avif" type="image/avif" />
        <source srcSet="/profile.webp" type="image/webp" />
        <img {...imgProps} />
      </picture>
    );
  }
  return <img {...imgProps} />;
}
