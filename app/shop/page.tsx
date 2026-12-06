import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, productKind } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Shop",
  description: "Hats and clothing from Dorothy's Flower Shop, made to order.",
  path: "/shop",
  image: "/product/the-marine-front.webp",
});

const FILTERS = [
  { href: "/shop", id: "all", label: "All" },
  { href: "/shop?kind=hats", id: "hat", label: "Hats" },
  { href: "/shop?kind=clothing", id: "apparel", label: "Clothing" },
] as const;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const active = kind === "clothing" ? "apparel" : kind === "hats" ? "hat" : "all";
  const list = PRODUCTS.filter((product) => active === "all" || productKind(product) === active);

  return (
    <div className="pt-[52px]">
      <div className="gutter flex items-baseline gap-6 border-b border-line py-4">
        <h1 className="sr-only">Shop</h1>
        {FILTERS.map((filter) => (
          <Link
            key={filter.id}
            href={filter.href}
            aria-current={filter.id === active ? "page" : undefined}
            className={filter.id === active ? "link-on" : "text-mute link-quiet"}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <ul className="gutter mt-3 grid grid-cols-2 gap-x-3 gap-y-10 pb-24 lg:grid-cols-4">
        {list.map((product, index) => (
          <li key={product.slug}>
            <ProductCard
              product={product}
              priority={index < 4}
              sizes="(min-width:1024px) 25vw, 50vw"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
