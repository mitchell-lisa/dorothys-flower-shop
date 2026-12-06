import { thumbUrl, type Slide } from "@/lib/slide-media";

/**
 * A cardboard mount with one window size, the way a box of 35mm slides sits
 * on a table. The frame is contained, never cropped, so a vertical picture
 * keeps its full height inside the mount.
 */
export function Mount({
  slide,
  priority = false,
  decorative = false,
}: {
  slide: Slide;
  priority?: boolean;
  /** Index covers sit inside a link that already names the roll. */
  decorative?: boolean;
}) {
  return (
    <span className="block bg-mount p-1.5 pb-2 ring-1 ring-inset ring-rule sm:p-2 sm:pb-2.5">
      <span className="relative block aspect-[3/2] overflow-hidden bg-film">
        <img
          src={thumbUrl(slide.file)}
          alt={decorative ? "" : slide.caption}
          width={slide.w}
          height={slide.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </span>
      <span className="mt-2 block label-sm text-mute" aria-hidden={decorative || undefined}>
        {slide.dateLabel}
      </span>
    </span>
  );
}
