const ALLOWED_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "a",
  "blockquote",
  "code",
  "pre",
  "hr",
  "br",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "span",
  "div",
]);

const DROP_WITH_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "noscript",
  "template",
]);

const ALLOWED_ATTRS = new Map([
  ["a", new Set(["href", "title", "target", "rel"])],
  ["img", new Set(["src", "alt", "title", "width", "height", "loading"])],
  ["code", new Set(["class"])],
  ["pre", new Set(["class"])],
  ["span", new Set(["class"])],
  ["div", new Set(["class"])],
]);

function isSafeUrl(raw, allowRelative = true) {
  const value = String(raw || "").trim();
  if (!value) return false;
  if (allowRelative && (value.startsWith("/") || value.startsWith("#"))) {
    return !value.startsWith("//");
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

/**
 * Strips scripts, event handlers, dangerous tags, and unsafe URLs from CMS HTML
 * without adding an external dependency. Works in both browser and SSR contexts.
 */
export function sanitizeHtml(input) {
  if (!input || typeof input !== "string") return "";

  if (typeof globalThis.DOMParser === "undefined") {
    // SSR fallback: remove dangerous blocks, inline event handlers, and javascript:/vbscript:/data: URLs.
    return input
      .replace(/<(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*\/?>/gi, "")
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\s+(href|src|action|formaction)\s*=\s*(["']?)\s*(?:javascript|vbscript|data):[^"'\s>]*\2/gi, "");
  }

  const doc = new globalThis.DOMParser().parseFromString(input, "text/html");
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 8) {
        child.remove();
        continue;
      }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName.toLowerCase();
      if (DROP_WITH_CONTENT_TAGS.has(tag)) {
        child.remove();
        continue;
      }
      if (!ALLOWED_TAGS.has(tag)) {
        walk(child);
        const parent = child.parentNode;
        while (child.firstChild) parent.insertBefore(child.firstChild, child);
        child.remove();
        continue;
      }
      const allowed = ALLOWED_ATTRS.get(tag) || new Set();
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on") || !allowed.has(name)) {
          child.removeAttribute(attr.name);
          continue;
        }
        if ((name === "href" || name === "src") && !isSafeUrl(attr.value)) {
          child.removeAttribute(attr.name);
        }
      }
      if (tag === "a" && child.getAttribute("target") === "_blank") {
        child.setAttribute("rel", "noopener noreferrer");
      }
      walk(child);
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}
