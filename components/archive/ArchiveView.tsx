"use client";

import { useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/slide-media";
import { Lightbox } from "./Lightbox";
import { Mount } from "./Mount";
import { SlideGrid } from "./SlideGrid";

/**
 * One sequence: the featured collage, then the rest of the roll. The lightbox
 * walks both, in that order.
 */
export function ArchiveView({
  featured,
  roll,
}: {
  featured: Frame[];
  roll: Frame[];
}) {
  const slides = useRef<Frame[]>([]);
  slides.current = [...featured, ...roll];
  const [open, setOpen] = useState<number | null>(null);
  const didUrl = useRef(false);

  const writeUrl = (index: number | null) => {
    const url = new URL(window.location.href);
    if (index === null) url.searchParams.delete("slide");
    else url.searchParams.set("slide", slides.current[index].id);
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
    const index = slides.current.findIndex((slide) => slide.id === id);
    if (index >= 0) setOpen(index);
  }, [featured, roll]);

  const rollFrom = open !== null && open >= featured.length ? open - featured.length : null;

  return (
    <>
      <ul className="grid grid-cols-2 items-start gap-x-3 gap-y-10 sm:grid-cols-6 sm:gap-x-4 sm:gap-y-12">
        {plan(featured).map(({ slide, span, hero }, i) => (
          <li key={slide.id} className={cellClass(span)}>
            <div className={hero ? "mx-auto w-full max-w-3xl" : undefined}>
              <button
                type="button"
                onClick={() => choose(i)}
                aria-label={slide.date ?? "Slide"}
                className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <Mount slide={slide} native large priority={hero} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="my-14 border-t border-rule sm:my-16" />

      <SlideGrid
        slides={roll}
        onOpen={(index) => choose(featured.length + index)}
        ensureIndex={rollFrom}
      />

      {open !== null && (
        <Lightbox
          slides={slides.current}
          index={open}
          onIndex={choose}
          onClose={() => choose(null)}
        />
      )}
    </>
  );
}

type Span = 2 | 4 | 6;

/** Van takes the first row. Later spans add up to 6 so each desktop row fills. */
function plan(frames: Frame[]): { slide: Frame; span: Span; hero: boolean }[] {
  let cursor = 0;
  return frames.map((slide, index) => {
    if (index === 0) {
      cursor = 0;
      return { slide, span: 6, hero: true };
    }
    const portrait = slide.h > slide.w;
    const room = cursor === 0 ? 6 : 6 - cursor;
    let span: Span = 2;
    if (!portrait && room >= 4 && index % 5 === 3) span = 4;
    if (span > room) span = 2;
    cursor = (cursor + span) % 6;
    return { slide, span, hero: false };
  });
}

function cellClass(span: Span): string {
  if (span === 6) return "col-span-2 sm:col-span-6";
  if (span === 4) return "col-span-2 sm:col-span-4";
  return "col-span-1 sm:col-span-2";
}
