"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { money, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";

const GROUND = "#F6F6F6";

const APPAREL_DELIVERY = [
  "Made to order. Flat $6 in the United States, and free on orders over $100.",
  "Thirty days to return an unworn piece. Write to us before you send it back.",
];

const HAT_DELIVERY = [
  "Hats are made to order. Embroidery takes a few working days, then the parcel ships.",
  "Flat $6 anywhere in the United States. Free on orders over $100.",
  "Thirty days. Unworn, with the sticker still on the bill, and we will refund it in full.",
];

export function ProductStage({ product }: { product: Product }) {
  const views = shots(product);
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [needSize, setNeedSize] = useState(false);
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const sized = (product.sizes?.length ?? 0) > 0;
  const forSale = product.purchasable !== false && product.inStock;
  const delivery = product.kind === "apparel" ? APPAREL_DELIVERY : HAT_DELIVERY;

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
    if (!forSale) return;
    if (sized && !size) {
      setNeedSize(true);
      const pickers = document.querySelectorAll<HTMLElement>("[data-size-picker]");
      const visible = [...pickers].find((node) => node.getClientRects().length > 0);
      visible?.scrollIntoView({ block: "center" });
      return;
    }
    add(product.slug, 1, undefined, size ?? undefined);
  }

  const buttonLabel =
    product.purchasable === false ? "Not yet" : product.inStock ? "Add to bag" : "Sold out";

  return (
    <div className="gutter lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,30%)_minmax(0,1fr)] lg:gap-x-8">
      <aside className="hidden lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100dvh-52px)] lg:flex-col lg:overflow-y-auto">
        <div className="my-auto w-full max-w-xs py-8 pr-4">
          <Name product={product} />
          <Accordions product={product} delivery={delivery} />
        </div>
      </aside>

      <div className="hidden lg:flex lg:flex-col lg:gap-3 lg:py-4">
        {views.map((src, i) => (
          <Frame key={src} src={src} alt={altFor(product, i, views.length)} priority={i === 0} />
        ))}
      </div>

      <aside className="hidden lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100dvh-52px)] lg:flex-col lg:overflow-y-auto">
        <div className="my-auto w-full max-w-xs py-8 pl-6">
          <Buy
            id="size-picker-desk"
            product={product}
            size={size}
            sized={sized}
            needSize={needSize}
            forSale={forSale}
            buttonLabel={buttonLabel}
            onSize={(value) => {
              setSize(value);
              setNeedSize(false);
            }}
            onAdd={addToBag}
          />
        </div>
      </aside>

      <div className="pt-3 lg:hidden">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="no-bar -mx-[14px] flex snap-x snap-mandatory overflow-x-auto"
        >
          {views.map((src, i) => (
            <div key={src} className="w-full shrink-0 snap-center">
              <Frame src={src} alt={altFor(product, i, views.length)} priority={i === 0} />
            </div>
          ))}
        </div>
        {views.length > 1 && (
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
        )}

        <div className="mt-6">
          <Name product={product} />
        </div>
        <div className="mt-6">
          <Buy
            id="size-picker-mobile"
            product={product}
            size={size}
            sized={sized}
            needSize={needSize}
            forSale={forSale}
            buttonLabel={buttonLabel}
            onSize={(value) => {
              setSize(value);
              setNeedSize(false);
            }}
            onAdd={addToBag}
          />
        </div>
        <div className="mt-8">
          <Accordions product={product} delivery={delivery} />
        </div>
      </div>
    </div>
  );
}

function shots(product: Product) {
  if (product.views?.length) return product.views;
  const pair = [product.images.front, product.images.angle].filter(Boolean);
  return pair.filter((src, i) => pair.indexOf(src) === i);
}

function altFor(product: Product, index: number, total: number) {
  if (!product.views?.length && total === 2) {
    return index === 0 ? `${product.name}, front` : `${product.name}, three-quarter view`;
  }
  return `${product.name}, view ${index + 1}`;
}

function Frame({ src, alt, priority }: { src: string; alt: string; priority: boolean }) {
  return (
    <div className="relative aspect-[4/5] w-full" style={{ background: GROUND }}>
      <Image src={src} alt={alt} fill priority={priority} sizes="(min-width:1024px) 30vw, 100vw" className="object-contain" />
    </div>
  );
}

function Name({ product }: { product: Product }) {
  return (
    <div>
      <h1 className="text-[15px] font-medium normal-case tracking-normal">{product.name}</h1>
      <p className="mt-1 tabular-nums">{money(product.price)}</p>
    </div>
  );
}

function Buy({
  id,
  product,
  size,
  sized,
  needSize,
  forSale,
  buttonLabel,
  onSize,
  onAdd,
}: {
  id: string;
  product: Product;
  size: string | null;
  sized: boolean;
  needSize: boolean;
  forSale: boolean;
  buttonLabel: string;
  onSize: (value: string | null) => void;
  onAdd: () => void;
}) {
  return (
    <div>
      {product.color ? (
        <p className="text-[13px]">
          <span className="text-mute">Color</span> {product.color}
        </p>
      ) : null}

      <div className={product.color ? "mt-5" : ""} data-size-picker>
        <label className="label text-mute" htmlFor={id}>
          Size
        </label>
        {sized ? (
          <select
            id={id}
            value={size ?? ""}
            aria-invalid={needSize || undefined}
            onChange={(event) => onSize(event.target.value || null)}
            className="mt-2 w-full border border-line bg-paper px-3 py-3 text-[13px]"
          >
            <option value="">Select size</option>
            {product.sizes?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-2 text-[13px]">One size</p>
        )}
        {needSize && <p className="mt-2 text-mute">Select a size.</p>}
      </div>

      <button type="button" onClick={onAdd} disabled={!forSale} className="btn btn-solid mt-5 w-full">
        {buttonLabel}
      </button>
    </div>
  );
}

function Accordions({ product, delivery }: { product: Product; delivery: string[] }) {
  return (
    <div className="mt-8 border-b border-line">
      <Section title="Product Details">
        <p>{product.short}</p>
        {product.details.length > 0 && (
          <ul className="mt-3 space-y-2">
            {product.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </Section>
      <Section title="Sizing">
        <p>{product.fit}</p>
      </Section>
      <Section title="Delivery and Returns">
        {delivery.map((line) => (
          <p key={line} className="mt-2 first:mt-0">
            {line}
          </p>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 label [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-mute group-open:hidden" aria-hidden>
          +
        </span>
        <span className="hidden text-mute group-open:inline" aria-hidden>
          −
        </span>
      </summary>
      <div className="pb-4 text-[13px] leading-relaxed text-mute">{children}</div>
    </details>
  );
}
