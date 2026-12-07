"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { money, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";

const SHIPPING = [
  "Made to order. Flat $6 in the United States, and free on orders over $100.",
  "Thirty days to return an unworn piece. Write to us before you send it back.",
];

export function CollectionStage({ product }: { product: Product }) {
  const views = product.views ?? [product.images.front];
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [needSize, setNeedSize] = useState(false);
  const [index, setIndex] = useState(0);
  const [stuck, setStuck] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const ground = product.ground ?? "#efe6dc";

  useEffect(() => {
    const target = buttonRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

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

  function addToBag() {
    if (!size) {
      setNeedSize(true);
      document.getElementById("size-picker")?.scrollIntoView({ block: "center" });
      return;
    }
    add(product.slug, 1, undefined, size);
  }

  const frame = (src: string, alt: string, priority = false) => (
    <div className="well aspect-[4/5] w-full" style={{ background: ground }}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width:1024px) 32vw, 100vw"
        className="object-contain"
      />
    </div>
  );

  return (
    <div className="gutter grid grid-cols-1 gap-8 pt-4 lg:grid-cols-[1.35fr_0.8fr] lg:items-start lg:gap-12 lg:pt-6">
      <div className="lg:hidden">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="no-bar -mx-[14px] flex snap-x snap-mandatory overflow-x-auto"
        >
          {views.map((src, i) => (
            <div key={src} className="w-full shrink-0 snap-center">
              {frame(src, `${product.name}, view ${i + 1}`, i === 0)}
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-2" role="tablist" aria-label={`${product.name} photos`}>
          {views.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1} of ${views.length}`}
              onClick={() => go(i)}
              className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-ink" : "bg-line"}`}
            />
          ))}
        </div>
      </div>

      <div className="hidden lg:grid lg:grid-cols-2 lg:gap-3">
        {views.map((src, i) => (
          <div key={src}>{frame(src, `${product.name}, view ${i + 1}`, i < 2)}</div>
        ))}
      </div>

      <div className="lg:sticky lg:top-[68px] lg:self-start lg:pb-16">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[15px] font-medium normal-case tracking-normal">{product.name}</h1>
          <p className="shrink-0 tabular-nums">{money(product.price)}</p>
        </div>
        <p className="mt-2 text-mute">{product.color}</p>

        <div id="size-picker" className="mt-6">
          <p className="label text-mute">Size</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
            {product.sizes?.map((option) => {
              const on = option === size;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setSize(option);
                    setNeedSize(false);
                  }}
                  className={`min-w-11 border px-3 py-2 label ${
                    on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {needSize && <p className="mt-3 text-mute">Select a size.</p>}
        </div>

        <button ref={buttonRef} type="button" onClick={addToBag} className="btn btn-solid mt-6 w-full">
          Add to bag
        </button>

        <div className="mt-8 border-b border-line">
          <Section title="Description" open>
            <p>{product.short}</p>
          </Section>
          <Section title="Details">
            <ul className="space-y-2">
              {product.details.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Section>
          <Section title="Size & fit">
            <p>{product.fit}</p>
          </Section>
          <Section title="Shipping & returns">
            {SHIPPING.map((line) => (
              <p key={line} className="mt-2 first:mt-0">
                {line}
              </p>
            ))}
          </Section>
        </div>
      </div>

      <div
        className={
          stuck
            ? "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-3.5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
            : "hidden"
        }
      >
        <button type="button" onClick={addToBag} className="btn btn-solid w-full">
          {size ? `Add to bag, ${size}` : "Add to bag"}
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  open = false,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group border-t border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 label [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-mute group-open:hidden" aria-hidden>
          +
        </span>
        <span className="hidden text-mute group-open:inline" aria-hidden>
          −
        </span>
      </summary>
      <div className="pb-4 text-mute">{children}</div>
    </details>
  );
}
