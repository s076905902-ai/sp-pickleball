import type { Metadata } from "next";

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "SP Pickleball";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.sportspoint.tw").replace(
  "https://sportspoint.tw",
  "https://www.sportspoint.tw"
);
const SITE_DESCRIPTION =
  process.env.NEXT_PUBLIC_SITE_DESCRIPTION ??
  "台灣最完整的匹克球拍購物、評測、比較與教學平台。專業球拍推薦、品牌介紹、技術教學一站搞定。";
const OG_DEFAULT = `${SITE_URL}/images/og-default.jpg`;

export function buildMetadata({
  title,
  description,
  canonical,
  ogImage,
  noIndex = false,
  keywords,
  type = "website",
}: {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  noIndex?: boolean;
  keywords?: string;
  type?: "website" | "article" | "product";
}): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — 台灣匹克球拍專家`;
  const metaDesc = description ?? SITE_DESCRIPTION;
  const canonicalUrl = canonical ?? SITE_URL;
  const image = ogImage ?? OG_DEFAULT;

  return {
    title: { absolute: fullTitle },
    description: metaDesc,
    keywords,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: canonicalUrl },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title: fullTitle as string,
      description: metaDesc,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "zh_TW",
      type: type === "article" ? "article" : type === "product" ? "website" : "website",
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle as string,
      description: metaDesc,
      images: [image],
    },
  };
}

export function buildBreadcrumbItems(
  items: { name: string; url: string }[]
): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}

const textEntities: Record<string, string> = {
  lt: "<",
  gt: ">",
  amp: "&",
  nbsp: " ",
  quot: '"',
  apos: "'",
};

/** Make a plain-text excerpt from imported HTML for metadata and structured data. */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/&([a-z]+|#x[\da-f]+|#\d+);/gi, (entity, name: string) => {
      const key = name.toLowerCase();
      if (!key.startsWith("#")) return Object.hasOwn(textEntities, key) ? textEntities[key] : entity;
      const isHex = key.startsWith("#x");
      const codePoint = Number.parseInt(key.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      const isSurrogate = codePoint >= 0xd800 && codePoint <= 0xdfff;
      return codePoint > 0 && codePoint <= 0x10ffff && !isSurrogate ? String.fromCodePoint(codePoint) : entity;
    })
    .replace(/<!--[\s\S]*?(?:-->|$)/g, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, " ")
    .replace(/<\/?[a-z](?:[^<>"']|"[^"]*"|'[^']*')*>/gi, " ")
    .replace(/<\/?[a-z][^<>]*$/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export { SITE_NAME, SITE_URL, SITE_DESCRIPTION, OG_DEFAULT };
