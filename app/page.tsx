import Link from "next/link";
import type { Metadata } from "next";
import { HomeBelow } from "@/components/HomeBelow";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { storeJsonLd } from "@/lib/schema";

export const metadata: Metadata = pageMeta({
  description:
    "A family. A storefront. A way of doing things. Hats carrying the mark of Dorothy's Flower Shop, made to order in Glassboro, New Jersey.",
  path: "/",
  image: "/archive/sign.webp",
});

/* The front of the shop is Mitchell's garden film: the flowers play
   full-viewport under the header, and the menu top-left is the way in.
   The picture stays his GIF (animated WebP where the browser can play it).
   Editorial bands sit below the fold. */
export default function Home() {
  return (
    <>
      <JsonLd data={storeJsonLd()} />
      <section className="relative h-[100svh] min-h-[480px] w-full bg-bone">
        <picture className="block h-full w-full">
          <source
            media="(min-width: 640px)"
            srcSet="/video/garden-hd.webp"
            type="image/webp"
          />
          <source srcSet="/video/garden.webp" type="image/webp" />
          <img
            src="/video/garden.gif"
            alt="The garden film: flowers moving, the shop's own footage"
            className="h-full w-full object-cover"
          />
        </picture>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/40 to-transparent" />
        <h1 className="sr-only">Dorothy&rsquo;s Flower Shop</h1>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 gutter pb-8">
          <Link href="/shop" className="label text-white hero-link">
            Shop the hats
          </Link>
        </div>
      </section>
      <HomeBelow />
    </>
  );
}
