"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import type { ArchiveTile } from "@/lib/archive-roll";
import { useDialogFocus } from "@/components/useDialogFocus";

const PAGE = 40;

export function ArchiveGrid({ tiles }: { tiles: ArchiveTile[] }) {
  const [count, setCount] = useState(Math.min(PAGE, tiles.length));
  const [open, setOpen] = useState<number | null>(null);
  const sentinel = useRef<HTMLLIElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useDialogFocus(open !== null, dialogRef);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || count >= tiles.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCount((current) => Math.min(tiles.length, current + PAGE));
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [count, tiles.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") setOpen((index) => (index === null || index >= tiles.length - 1 ? index : index + 1));
      if (event.key === "ArrowLeft") setOpen((index) => (index === null || index <= 0 ? index : index - 1));
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, tiles.length]);

  const visible = tiles.slice(0, count);
  const slide = open === null ? null : tiles[open];

  const step = (dir: -1 | 1) => {
    setOpen((index) => {
      if (index === null) return index;
      const next = index + dir;
      if (next < 0 || next >= tiles.length) return index;
      return next;
    });
  };

  const onTouchStart = (event: TouchEvent) => {
    const point = event.changedTouches[0];
    touch.current = { x: point.clientX, y: point.clientY };
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-1.5 lg:grid-cols-4">
        {visible.map((tile, index) => (
          <li key={tile.id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="relative block aspect-square w-full bg-bone"
              aria-label="Open photograph"
            >
              <img
                src={tile.thumb}
                alt=""
                loading={index < 4 ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </button>
          </li>
        ))}
        {count < tiles.length ? <li ref={sentinel} className="col-span-full h-px" aria-hidden /> : null}
      </ul>

      {slide ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Photograph"
          tabIndex={-1}
          className="fixed inset-0 z-[60] flex flex-col bg-paper outline-none"
        >
          <div className="flex justify-end gutter py-3">
            <button type="button" onClick={() => setOpen(null)} className="label min-h-11">
              Close
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center px-3"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={slide.full}
              alt=""
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div className="flex items-center justify-between gutter pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <button type="button" onClick={() => step(-1)} className="label min-h-11 disabled:opacity-30" disabled={open === 0}>
              Previous
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="label min-h-11 disabled:opacity-30"
              disabled={open === tiles.length - 1}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
