import Link from "next/link";
import { Mount } from "@/components/archive/Mount";
import { featuredSlides } from "@/lib/slides";

/* The front of the shop is the garden film: the flowers play under the
   header, and the menu top-left is the way in. Five shop slides sit just
   under it, the van in the middle, and open the archive.

   The film is an animated image, not a <video>: autoplay video gets blocked
   on phones in low-power mode, and a GIF never asks permission. Modern
   browsers get animated WebP; anything older falls back to the GIF. */
export default function Home() {
  const [van, mums, lily, basket, girls] = featuredSlides();
  const frames = [
    { slide: lily, className: "lg:col-start-1 lg:row-start-1" },
    { slide: mums, className: "lg:col-start-4 lg:row-start-1" },
    { slide: basket, className: "lg:col-start-1 lg:row-start-2" },
    { slide: girls, className: "lg:col-start-4 lg:row-start-2" },
  ];

  return (
    <>
      <section className="relative h-[78svh] min-h-[420px] w-full bg-bone">
        <picture className="block h-full w-full">
          <source
            media="(min-width: 640px)"
            srcSet="/video/garden-hd.webp"
            type="image/webp"
          />
          <source srcSet="/video/garden.webp" type="image/webp" />
          <img
            src="/video/garden.gif"
            alt=""
            className="h-full w-full object-cover"
          />
        </picture>

        {/* quiet scrim at the top so the white header type always reads */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/40 to-transparent" />
      </section>

      <section className="bg-plaster pb-16 pt-0 sm:pb-20">
        <div className="gutter border-b border-rule py-4">
          <h2 className="label">
            <Link href="/archive" className="link-quiet">
              The archive
            </Link>
          </h2>
        </div>
        <div className="gutter grid grid-cols-2 gap-3 pt-4 lg:grid-cols-4 lg:grid-rows-2">
          <Link
            href={`/archive?slide=${van.id}`}
            aria-label="The archive"
            className="col-span-2 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <Mount slide={van} full priority />
          </Link>
          {frames.map(({ slide, className }) => (
            <Link
              key={slide.id}
              href={`/archive?slide=${slide.id}`}
              aria-label={slide.date ?? "The archive"}
              className={`block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${className}`}
            >
              <Mount slide={slide} full />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
