import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";
import { allCategories, allEvents } from "@/lib/slides";

const SITE = "https://dorothys-flower-shop.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/shop", "/about", "/archive", "/garden", "/gnocchi", "/shipping"].map((p) => ({
    url: `${SITE}${p}`,
    lastModified: now,
    priority: p === "" ? 1 : 0.8,
  }));
  const archive = allCategories().flatMap((c) => [
    { url: `${SITE}/archive/${c.slug}`, lastModified: now, priority: 0.6 },
    { url: `${SITE}/archive/${c.slug}/year`, lastModified: now, priority: 0.5 },
    ...allEvents()
      .filter((e) => e.categorySlug === c.slug)
      .map((e) => ({
        url: `${SITE}/archive/${c.slug}/${e.slug}`,
        lastModified: now,
        priority: 0.5,
      })),
  ]);
  const products = PRODUCTS.map((p) => ({
    url: `${SITE}/shop/${p.slug}`,
    lastModified: now,
    priority: 0.9,
  }));
  return [...pages, ...archive, ...products];
}
