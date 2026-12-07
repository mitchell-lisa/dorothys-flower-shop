"use client";

import Image from "next/image";
import Link from "next/link";
import { money, type Product } from "@/lib/products";

/* One box for every piece: 4:5, garment contained on flat gray.
   Name sits left, price right, in ordinary sentence case. */
const GROUND = "#F6F6F6";

export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width:1024px) 25vw, 50vw",
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
}) {
  const hover = product.images.angle !== product.images.front;
  return (
    <article className="group">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] w-full overflow-hidden" style={{ background: GROUND }}>
          <Image
            src={product.images.front}
            alt={product.name}
            fill
            sizes={sizes}
            priority={priority}
            className={`object-contain ${hover ? "transition-opacity duration-500 lg:group-hover:opacity-0" : ""}`}
          />
          {hover && (
            <Image
              src={product.images.angle}
              alt=""
              fill
              sizes={sizes}
              className="object-contain opacity-0 transition-opacity duration-500 lg:group-hover:opacity-100"
            />
          )}
          {!product.inStock && (
            <span className="absolute left-3 top-3 bg-paper px-2 py-1 label-sm text-mute">
              Sold out
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-[13px] leading-snug">{product.name}</p>
          <p className="shrink-0 text-[13px] tabular-nums leading-snug">{money(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}
