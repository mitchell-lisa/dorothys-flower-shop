import type { Metadata } from "next";
import { SITE } from "./site";

export function pageMeta(opts: {
  title?: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const path = opts.path === "/" ? "" : opts.path;
  const url = `${SITE}${path}`;
  const title = opts.title
    ? `${opts.title} · Dorothy's Flower Shop`
    : "Dorothy's Flower Shop";
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: opts.description,
      url,
      siteName: "Dorothy's Flower Shop",
      type: "website",
      images: opts.image ? [{ url: opts.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      images: opts.image ? [opts.image] : undefined,
    },
    robots: opts.noIndex ? { index: false, follow: false } : undefined,
  };
}
