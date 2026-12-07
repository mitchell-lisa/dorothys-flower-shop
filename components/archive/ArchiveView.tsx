"use client";

import { useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/slide-media";
import { Lightbox } from "./Lightbox";
import { Mount } from "./Mount";
import { SlideGrid } from "./SlideGrid";

/**
 * The van sits alone, centered. Everything after it — the rest of the
 * featured picks, then the roll — is one grid of identical tiles. The
 * lightbox walks that same order.
 */
export function ArchiveView({
  featured,
  roll,
}: {
  featured: Frame[];
  roll: Frame[];
}) {
  const van = featured[0];
  const rest = [...featured.slice(1), ...roll];
  const slides = useRef<Frame[]>([]);
  slides.current = van ? [van, ...rest] : rest;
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

  const restFrom = open !== null && open > 0 ? open - 1 : null;

  return (
    <>
      {van ? (
        <div className="mx-auto mb-8 w-1/2 sm:mb-10 sm:w-1/3 lg:w-1/4">
          <button
            type="button"
            onClick={() => choose(0)}
            aria-label={van.date ?? "Slide"}
            className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Mount slide={van} priority />
          </button>
        </div>
      ) : null}

      <SlideGrid
        slides={rest}
        onOpen={(index) => choose(index + 1)}
        ensureIndex={restFrom}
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
