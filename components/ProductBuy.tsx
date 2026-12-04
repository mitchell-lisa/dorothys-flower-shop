"use client";

import { useEffect, useRef, useState } from "react";
import { money, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";

export function ProductBuy({ product }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [stuck, setStuck] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = buttonRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setStuck(!entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  function addToCart() {
    if (product.inStock) add(product.slug, qty);
  }

  return (
    <div className="mt-7">
      <div className="flex items-stretch gap-2">
        <div className="flex items-center border border-ink">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3.5 label text-mute hover:text-ink"
            aria-label="Fewer"
          >
            −
          </button>
          <span className="w-7 text-center label tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            className="px-3.5 label text-mute hover:text-ink"
            aria-label="More"
          >
            +
          </button>
        </div>

        <button
          ref={buttonRef}
          onClick={addToCart}
          disabled={!product.inStock}
          className="btn btn-solid flex-1"
        >
          {product.inStock ? "Add to cart" : "Sold out"}
        </button>
      </div>

      <p className="mt-3 text-mute">Made to order. Ships in about a week.</p>
      <p className="mt-1 label text-mute">One size, adjustable · Free shipping over $100</p>

      <div
        className={
          stuck
            ? "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-3.5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
            : "hidden"
        }
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="label truncate">{product.name}</p>
            <p className="label tabular-nums text-mute">{money(product.price)}</p>
          </div>
          <button onClick={addToCart} disabled={!product.inStock} className="btn btn-solid shrink-0">
            {product.inStock ? "Add to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </div>
  );
}
