import type { Metadata } from "next";
import { siteUrl } from "./site-url";

type PageDetails = {
  path: string;
  title: string;
  description: string;
  product?: { image: string; alt: string };
};

export function publicPageMetadata({ path, title, description, product }: PageDetails): Metadata {
  const url = new URL(path, siteUrl).href;
  const shareTitle = /\bzenlora\b/i.test(title) ? title : `${title} | Zenlora`;
  const image = product?.image && URL.canParse(product.image, siteUrl)
    ? new URL(product.image, siteUrl)
    : null;
  const preview = image && ["https:", "http:"].includes(image.protocol)
    ? { url: image.href, alt: product?.alt || title }
    : {
        url: new URL("/hero/skincare-desktop.jpg", siteUrl).href,
        width: 1920,
        height: 1080,
        alt: "Zenlora skincare bottles behind rain-speckled glass",
      };
  const shared = { title: shareTitle, description, images: [preview] };

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { ...shared, type: "website", siteName: "Zenlora", url },
    twitter: { ...shared, card: "summary_large_image" },
  };
}
