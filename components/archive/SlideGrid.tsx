"use client";

import { useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/slide-media";
import { Lightbox } from "./Lightbox";
import { Mount } from "./Mount";

const PAGE = 36;

/**
 * One roll. The first page is in the HTML; the rest arrive as you near the
 * end. The lightbox can still walk every frame.
 */
export function SlideGrid({ slides }: { slides: Frame[] }) {
  const [count, setCount] = useState(Math.min(PAGE, slides.length));
  const [open, setOpen] = useState<number | null>(null);
  const didUrl = useRef(false);
  const slidesRef = useRef(slides);
  const sentinel = useRef<HTMLLIElement>(null);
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

  const close = () => {
    setCount((current) => {
      if (open === null || open < current) return current;
      const pageEnd = Math.ceil((open + 1) / PAGE) * PAGE;
      return Math.min(slidesRef.current.length, Math.max(current, pageEnd));
    });
    choose(null);
  };

  useEffect(() => {
    if (didUrl.current) return;
    didUrl.current = true;
    const id = new URLSearchParams(window.location.search).get("slide");
    if (!id) return;
    const index = slides.findIndex((slide) => slide.id === id);
    if (index < 0) return;
    setOpen(index);
    setCount((current) => Math.max(current, Math.min(slides.length, index + 1)));
  }, [slides]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || count >= slides.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCount((current) => Math.min(slides.length, current + PAGE));
        }
      },
      { rootMargin: "700px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [count, slides.length]);

  const visible = slides.slice(0, count);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((slide, i) => (
          <li key={slide.id}>
            <button
              type="button"
              onClick={() => choose(i)}
              aria-label={slide.date ?? "Slide"}
              className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <Mount slide={slide} priority={i < 2} />
            </button>
          </li>
        ))}
        {count < slides.length ? <li ref={sentinel} className="col-span-full h-px" aria-hidden /> : null}
      </ul>

      {open !== null && (
        <Lightbox
          slides={slides}
          index={open}
          onIndex={choose}
          onClose={close}
        />
      )}
    </>
  );
}
