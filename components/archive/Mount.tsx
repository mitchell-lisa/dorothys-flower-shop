import { thumbUrl, type Frame } from "@/lib/slide-media";

/** One mount size for every slide. The date line is always there, and blank when undated. */
export function Mount({
  slide,
  priority = false,
}: {
  slide: Frame;
  priority?: boolean;
}) {
  return (
    <span className="block bg-mount p-1.5 pb-2 ring-1 ring-inset ring-rule sm:p-2 sm:pb-2.5">
      <span className="relative block aspect-[4/3] overflow-hidden bg-mount">
        <img
          src={thumbUrl(slide.file)}
          alt=""
          width={slide.w}
          height={slide.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </span>
      <span className="mt-2 block h-[1.05rem] truncate font-serif text-[0.95rem] leading-none text-ink">
        {slide.date ?? ""}
      </span>
    </span>
  );
}
