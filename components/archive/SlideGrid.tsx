"use client";

import { useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/slide-media";
import { Mount } from "./Mount";

const PAGE = 36;

/** The roll under the featured collage. Images arrive as the end of the list nears. */
export function SlideGrid({
  slides,
  onOpen,
  ensureIndex,
}: {
  slides: Frame[];
  onOpen: (index: number) => void;
  /** When the lightbox is on a frame further down the roll, mount through that frame. */
  ensureIndex: number | null;
}) {
  const [count, setCount] = useState(Math.min(PAGE, slides.length));
  const sentinel = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (ensureIndex === null || ensureIndex < 0) return;
    const need = Math.min(slides.length, Math.ceil((ensureIndex + 1) / PAGE) * PAGE);
    setCount((current) => Math.max(current, need));
  }, [ensureIndex, slides.length]);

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
    <ul className="grid grid-cols-2 items-start gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {visible.map((slide, i) => (
        <li key={slide.id}>
          <button
            type="button"
            onClick={() => onOpen(i)}
            aria-label={slide.date ?? "Slide"}
            className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Mount slide={slide} />
          </button>
        </li>
      ))}
      {count < slides.length ? <li ref={sentinel} className="col-span-full h-px" aria-hidden /> : null}
    </ul>
  );
}
