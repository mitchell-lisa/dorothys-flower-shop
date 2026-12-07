import { fullUrl, thumbUrl, type Frame } from "@/lib/slide-media";

/** A cardboard mount. The date is the only writing, and only when there is one. */
export function Mount({
  slide,
  priority = false,
  full = false,
  native = false,
  large = false,
}: {
  slide: Frame;
  priority?: boolean;
  /** Shop row uses the 1600px file. Everything else uses the 480px thumb. */
  full?: boolean;
  /** Keep the slide's own orientation instead of a shared 3:2 window. */
  native?: boolean;
  large?: boolean;
}) {
  return (
    <span
      className={`block bg-mount ring-1 ring-inset ring-rule ${
        large ? "p-2 pb-3 sm:p-3 sm:pb-4" : "p-1.5 pb-2 sm:p-2 sm:pb-2.5"
      }`}
    >
      <span
        className="relative block overflow-hidden bg-film"
        style={{ aspectRatio: native ? `${slide.w} / ${slide.h}` : "3 / 2" }}
      >
        <img
          src={full ? fullUrl(slide.file) : thumbUrl(slide.file)}
          alt=""
          width={slide.w}
          height={slide.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className={`absolute inset-0 h-full w-full ${native ? "object-cover" : "object-contain"}`}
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
