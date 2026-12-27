import { describe, expect, it } from "vitest";
import { sanitizeHtml } from "./sanitizeHtml.js";

describe("sanitizeHtml", () => {
  it("strips scripts, event handlers, iframes, and javascript URLs while keeping safe formatting", () => {
    const dirty =
      '<p>Hello <strong>world</strong></p><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(2)" onclick="alert(3)">Bad</a><a href="https://example.com" target="_blank">Good</a><img src="x" onerror="alert(4)" alt="pic" />';
    const clean = sanitizeHtml(dirty);

    expect(clean).toContain("<p>Hello <strong>world</strong></p>");
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/<iframe/i);
    expect(clean).not.toMatch(/onclick/i);
    expect(clean).not.toMatch(/onerror/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).toContain('href="https://example.com"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });
});
