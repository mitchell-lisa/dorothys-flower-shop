"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "@/lib/products";

export function Gallery({ product }: { product: Product }) {
  const shots = [
    { src: product.images.front, alt: `${product.name}, front` },
    { src: product.images.angle, alt: `${product.name}, three-quarter view` },
  ];
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function onScroll() {
    const el = scroller.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function go(next: number) {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setIndex(next);
  }

  return (
    <div>
      <div
        ref={scroller}
        onScroll={onScroll}
        className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto lg:grid lg:grid-cols-1 lg:overflow-visible"
      >
        {shots.map((shot, i) => (
          <div key={shot.src} className="well aspect-[4/5] w-full shrink-0 snap-center lg:w-auto" style={{ background: "#F6F6F6" }}>
            <Image
              src={shot.src}
              alt={shot.alt}
              fill
              priority={i === 0}
              sizes="(min-width:1024px) 58vw, 100vw"
              className="object-contain"
            />
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-2 lg:hidden" role="tablist" aria-label={`${product.name} photos`}>
        {shots.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Photo ${i + 1} of ${shots.length}`}
            onClick={() => go(i)}
            className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-ink" : "bg-line"}`}
          />
        ))}
      </div>
    </div>
  );
}
