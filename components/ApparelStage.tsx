"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { money, type Product } from "@/lib/products";
import { ProductBuy } from "./ProductBuy";

export function ApparelStage({ product }: { product: Product }) {
  const ways = product.colorways ?? [];
  const [colorIndex, setColorIndex] = useState(0);
  const [shotIndex, setShotIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const way = ways[colorIndex];
  const art = way?.art ?? product.art ?? [];
  const ground = way?.ground ?? product.ground ?? "#F4F1EA";
  const shots = [
    ...(way?.image
      ? [{ src: way.image, alt: product.name, plate: false, ground: "#F4F4F2" }]
      : []),
    ...art.map((src, i) => ({
      src,
      alt: i === 0 ? `${product.name} artwork` : `${product.name} artwork, detail`,
      plate: true,
      ground,
    })),
  ];

  function go(next: number) {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setShotIndex(next);
  }

  function choose(next: number) {
    setColorIndex(next);
    setShotIndex(0);
    scroller.current?.scrollTo({ left: 0 });
  }

  return (
    <div className="gutter grid grid-cols-1 gap-3 pt-3 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
      <div>
        <div
          ref={scroller}
          onScroll={() => {
            const el = scroller.current;
            if (!el || el.clientWidth === 0) return;
            setShotIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto lg:grid lg:grid-cols-1 lg:overflow-visible"
        >
          {shots.map((shot, i) => (
            <div
              key={`${way?.name ?? "one"}-${shot.src}`}
              className="well aspect-[4/5] w-full shrink-0 snap-center lg:w-auto"
              style={{ background: shot.ground }}
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                priority={i === 0}
                sizes="(min-width:1024px) 58vw, 100vw"
                className={shot.plate ? "object-contain p-8 sm:p-16" : "object-contain"}
              />
            </div>
          ))}
        </div>
        {shots.length > 1 && (
          <div className="mt-3 flex justify-center gap-2 lg:hidden" role="tablist" aria-label={`${product.name} photos`}>
            {shots.map((shot, i) => (
              <button
                key={shot.src + i}
                type="button"
                role="tab"
                aria-selected={i === shotIndex}
                aria-label={`Photo ${i + 1} of ${shots.length}`}
                onClick={() => go(i)}
                className={`h-1.5 w-1.5 rounded-full ${i === shotIndex ? "bg-ink" : "bg-line"}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-[68px] lg:h-fit lg:self-start lg:pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h1>{product.name}</h1>
          <p className="tabular-nums text-mute">{money(product.price)}</p>
        </div>
        <p className="mt-4 max-w-text text-mute">{product.short}</p>
        {product.specs && <p className="mt-2 text-mute">{product.specs}</p>}
        {ways.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {ways.map((option, index) => (
              <button
                key={option.name}
                type="button"
                aria-pressed={index === colorIndex}
                onClick={() => choose(index)}
                className={index === colorIndex ? "link-on" : "text-mute"}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
        <ProductBuy product={product} color={way?.name} />
      </div>
    </div>
  );
}
