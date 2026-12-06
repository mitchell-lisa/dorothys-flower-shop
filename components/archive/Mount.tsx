import { fullUrl, thumbUrl, type Frame } from "@/lib/slide-media";

/** A cardboard mount. The date is the only writing, and only when there is one. */
export function Mount({
  slide,
  priority = false,
  full = false,
}: {
  slide: Frame;
  priority?: boolean;
  /** Featured frames use the 1600px file. The roll uses the 480px thumb. */
  full?: boolean;
}) {
  return (
    <span className="block bg-mount p-1.5 pb-2 ring-1 ring-inset ring-rule sm:p-2 sm:pb-2.5">
      <span className="relative block aspect-[3/2] overflow-hidden bg-film">
        <img
          src={full ? fullUrl(slide.file) : thumbUrl(slide.file)}
          alt=""
          width={slide.w}
          height={slide.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </span>
      {slide.date ? (
        <span className="mt-2 block font-serif text-[0.95rem] leading-none text-ink">
          {slide.date}
        </span>
      ) : null}
    </span>
  );
}
