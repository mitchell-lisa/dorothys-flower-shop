import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS, productKind, type Product } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Shop",
  description: "The Family Archive Collection, and the hats. Made to order.",
  path: "/shop",
  image: "/collection/the-waxed-field-jacket-1.webp",
});

const FILTERS = [
  { href: "/shop", id: "all", label: "All" },
  { href: "/shop?kind=men", id: "men", label: "Men" },
  { href: "/shop?kind=women", id: "women", label: "Women" },
  { href: "/shop?kind=hats", id: "hats", label: "Hats" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

function shown(product: Product, filter: FilterId) {
  if (filter === "hats") return productKind(product) === "hat";
  if (filter === "men") return product.audience === "men" || product.audience === "unisex";
  if (filter === "women") return product.audience === "women" || product.audience === "unisex";
  return true;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const active: FilterId =
    kind === "men" || kind === "women" || kind === "hats" ? kind : "all";
  const list = PRODUCTS.filter((product) => shown(product, active));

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

      <ul className="gutter mt-6 grid grid-cols-2 gap-x-3 gap-y-12 pb-28 lg:mt-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16">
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
