"use client";

import { useEffect, useRef, useState } from "react";
import type { Slide } from "@/lib/slide-media";
import { Lightbox } from "./Lightbox";
import { Mount } from "./Mount";

/**
 * Lazy thumbnail grid plus the lightbox. `preview` keeps a long roll from
 * painting every mount before anyone asks; the lightbox can still walk the
 * whole set.
 */
export function SlideGrid({
  slides,
  preview,
}: {
  slides: Slide[];
  preview?: number;
}) {
  const initial = preview && preview < slides.length ? preview : slides.length;
  const [count, setCount] = useState(initial);
  const [open, setOpen] = useState<number | null>(null);
  const didUrl = useRef(false);
  const slidesRef = useRef(slides);
  slidesRef.current = slides;

  const writeUrl = (index: number | null) => {
    const url = new URL(window.location.href);
    if (index === null) url.searchParams.delete("slide");
    else url.searchParams.set("slide", slidesRef.current[index].id);
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.replaceState(null, "", next);
  };

  const choose = (index: number | null) => {
    setOpen(index);
    writeUrl(index);
  };

  useEffect(() => {
    if (didUrl.current) return;
    didUrl.current = true;
    const id = new URLSearchParams(window.location.search).get("slide");
    if (!id) return;
    const index = slides.findIndex((s) => s.id === id);
    if (index < 0) return;
    setOpen(index);
  }, [slides]);

  const visible = slides.slice(0, count);
  const rest = slides.length - count;

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((slide, i) => (
          <li key={slide.id}>
            <button
              type="button"
              onClick={() => choose(i)}
              className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <Mount slide={slide} priority={i < 2} />
            </button>
          </li>
        ))}
      </ul>

      {rest > 0 && (
        <button
          type="button"
          className="btn btn-ghost mt-10"
          onClick={() => setCount(slides.length)}
        >
          Show the rest
          <span className="tabular-nums">{rest}</span>
        </button>
      )}

      {open !== null && (
        <Lightbox
          slides={slides}
          index={open}
          onIndex={choose}
          onClose={() => choose(null)}
        />
      )}
    </>
  );
}
