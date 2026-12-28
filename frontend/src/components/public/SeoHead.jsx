import { Helmet } from "react-helmet-async";
import { useLocation, useOutletContext } from "react-router-dom";
import {
  DEFAULT_SEO_TITLE,
  DEFAULT_SITE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  sanitizeSiteCopy,
} from "../../lib/siteConfig.js";
import {
  resolveSeoImageUrl,
  safeJson,
  siteOrigin,
} from "../../lib/schemaBuilders.js";

export default function SeoHead({
  title,
  description,
  imageId,
  type = "website",
  jsonLd,
  noIndex = false,
}) {
  const { settings } = useOutletContext() || {};
  const location = useLocation();
  const siteTitle = settings?.siteTitle || SITE_NAME;
  let fullTitle =
    title || sanitizeSiteCopy(settings?.defaultSeoTitle, DEFAULT_SEO_TITLE);
  if (title && !title.includes("|") && !title.includes(SITE_NAME)) {
    fullTitle = `${title} | ${siteTitle}`;
  }
  const metaDescription = sanitizeSiteCopy(
    description || settings?.defaultSeoDescription || settings?.siteDescription,
    SITE_DESCRIPTION,
  );
  const origin = (siteOrigin(settings) || DEFAULT_SITE_URL).replace(/\/$/, "");
  const canonical = origin
    ? `${origin}${location.pathname === "/" ? "/" : location.pathname}`
    : undefined;
  const image = resolveSeoImageUrl(imageId || "/profile.jpg", origin);
  const structuredData = Array.isArray(jsonLd)
    ? jsonLd
    : jsonLd
      ? [jsonLd]
      : [];

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="author" content={SITE_NAME} />
      <meta name="geo.region" content="IN-MH" />
      <meta name="geo.placename" content="Pune" />
      <meta name="robots" content={noIndex ? "noindex, follow" : "index, follow"} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteTitle} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      {canonical && <meta property="og:url" content={canonical} />}
      {image && <meta property="og:image" content={image} />}
      {image && <meta property="og:image:alt" content={fullTitle} />}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      {image && <meta name="twitter:image" content={image} />}
      {image && <meta name="twitter:image:alt" content={fullTitle} />}
      {structuredData.map((entry, index) => (
        <script
          key={`${entry["@type"] || "schema"}-${index}`}
          type="application/ld+json"
        >
          {safeJson(entry)}
        </script>
      ))}
    </Helmet>
  );
}
