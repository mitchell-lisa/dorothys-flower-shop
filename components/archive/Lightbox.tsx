"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type TouchEvent } from "react";
import {
  categorySlug,
  eventSlug,
  fullUrl,
  thumbUrl,
  type Slide,
} from "@/lib/slide-media";

export function Lightbox({
  slides,
  index,
  onIndex,
  onClose,
}: {
  slides: Slide[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onIndexRef = useRef(onIndex);
  const onCloseRef = useRef(onClose);
  const indexRef = useRef(index);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const announced = useRef(false);
  const captionId = useId();
  const helpId = useId();
  const slide = slides[index];
  const [fullReady, setFullReady] = useState(false);
  const [live, setLive] = useState("");

  onIndexRef.current = onIndex;
  onCloseRef.current = onClose;
  indexRef.current = index;

  useEffect(() => {
    setFullReady(false);
    if (!slide) return;
    if (!announced.current) {
      announced.current = true;
      return;
    }
    setLive(`Slide ${index + 1} of ${slides.length}. ${slide.caption}`);
  }, [slide, index, slides.length]);

  useEffect(() => {
    const next = slides[index + 1];
    const prev = slides[index - 1];
    for (const neighbor of [next, prev]) {
      if (!neighbor) continue;
      const img = new Image();
      img.src = fullUrl(neighbor.file);
    }
  }, [index, slides]);

  useEffect(() => {
    const node = dialogRef.current;
    if (!node) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.focus();

    const focusable = () =>
      [...node.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];

    const onKey = (e: KeyboardEvent) => {
      const i = indexRef.current;
      const last = slides.length - 1;
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (i < last) onIndexRef.current(i + 1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (i > 0) onIndexRef.current(i - 1);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus();
    };
  }, [slides.length]);

  useEffect(() => {
    const node = dialogRef.current;
    if (!node) return;
    if (!node.contains(document.activeElement)) node.focus();
  }, [index]);

  if (!slide) return null;

  const atStart = index === 0;
  const atEnd = index === slides.length - 1;
  const step = (dir: -1 | 1) => {
    const next = index + dir;
    if (next < 0 || next >= slides.length) return;
    onIndex(next);
  };

  const onTouchStart = (e: TouchEvent) => {
    const t = e.changedTouches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={captionId}
      aria-describedby={helpId}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex flex-col bg-film text-plaster outline-none"
    >
      <p id={helpId} className="sr-only">
        Left and right arrow keys move between slides. Escape closes. On a touch
        screen, swipe sideways.
      </p>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <div className="flex items-center justify-between gap-4 gutter py-3">
        <p className="label tabular-nums text-plaster/70">
          {index + 1}
          <span className="text-plaster/40"> / </span>
          {slides.length}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="label link-quiet min-h-11 px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plaster"
        >
          Close
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 items-center justify-center px-3 touch-none sm:px-8"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="relative h-[min(68dvh,100%)] w-full">
          <img
            src={thumbUrl(slide.file)}
            alt=""
            width={slide.w}
            height={slide.h}
            className="absolute inset-0 m-auto h-full w-full object-contain"
          />
          <img
            src={fullUrl(slide.file)}
            alt={slide.caption}
            width={slide.w}
            height={slide.h}
            draggable={false}
            onLoad={() => setFullReady(true)}
            className={`absolute inset-0 m-auto h-full w-full object-contain transition-opacity duration-200 ${
              fullReady ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>

      <div className="gutter pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <p
          id={captionId}
          className="mx-auto max-w-text text-center font-serif text-[1.05rem] font-normal leading-snug"
        >
          {slide.caption}
        </p>
        <p className="mt-3 text-center label-sm text-plaster/60">{slide.dateLabel}</p>
        <p className="mt-1 text-center">
          <Link
            href={`/archive/${categorySlug(slide.category)}/${eventSlug(slide.event)}`}
            className="link-quiet font-serif text-[0.98rem]"
            onClick={onClose}
          >
            {slide.event}
          </Link>
        </p>
        <div className="mx-auto mt-4 flex max-w-text items-center justify-between">
          <button
            type="button"
            disabled={atStart}
            onClick={() => step(-1)}
            className="label min-h-11 px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plaster disabled:opacity-30"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={atEnd}
            onClick={() => step(1)}
            className="label min-h-11 px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plaster disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
