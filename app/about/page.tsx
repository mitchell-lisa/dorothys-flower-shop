import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { storeJsonLd } from "@/lib/schema";

/** b13-72. The mount was never dated, so the page shows no date. */
const HERO =
  "https://vl5nrumgart783fg.public.blob.vercel-storage.com/archive/full/undated_canoe-trip_men-standing-driveway-yellow-house_33.jpg";

export const metadata: Metadata = pageMeta({
  title: "The Story",
  description:
    "Before it was a flower shop, it was a feed store. Before it was a brand, it was a family. The story of Dorothy's Flower Shop, kept.",
  path: "/about",
  image: HERO,
});

/* The prose survives. It is the reason the brand exists. What changes is that
   it no longer performs: no italic serif, no centered pull quotes. Small type in
   a narrow column, with the pictures running full width around it. */
export default function AboutPage() {
  return (
    <div className="pt-[52px]">
      <JsonLd data={storeJsonLd()} />
      {/* full-bleed opener */}
      <section className="relative h-[70vh] min-h-[420px] w-full bg-bone">
        <Image
          src={HERO}
          alt="A family photograph"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </section>
      <div className="gutter py-3">
        <h1 className="label">The story</h1>
      </div>

      {/* the text */}
      <section className="gutter pt-14 sm:pt-20">
        <div className="max-w-text">
          <p className="label">Before it was a flower shop, it was a feed store</p>
          <div className="prose-quiet mt-6 text-mute">
            <p>
              Long before any of this, it was just a small place on a small street, where my
              grandmother (we called her Mom&nbsp;Mom) arranged roses, gladiolus
              and carnations into something worth taking home.
            </p>
            <Image
              src="/archive/photo-1.webp"
              alt="A handwritten family record"
              width={736}
              height={981}
              sizes="11rem"
              className="my-8 h-auto w-[min(11rem,58%)]"
            />
            <p>
              It started as a feed store, the kind of place where neighbors came in for the
              small things and stayed for the long ones. Over time the feed gave way to
              flowers. Buckets in the back. Vases in the window. A small gift area up front
              with dish gardens, plants, and the kind of thoughtful objects you only notice
              when someone has chosen them for you.
            </p>
            <p>
              Mom&nbsp;Mom ran it the way she ran everything else: with care, with attention,
              with a kind of grace that didn&rsquo;t announce itself. She arranged. She
              remembered names. She wrapped paper around stems with hands that had done it ten
              thousand times.
            </p>
            <Image
              src="/archive/sign.webp"
              alt="The shop sign"
              width={1800}
              height={1800}
              sizes="9rem"
              className="my-8 h-auto w-[min(9rem,46%)]"
            />
            <p>
              The shop was a business, but it was also a room in the family house. When you
              walked in, you were known.
            </p>
            <Image
              src="/archive/family-photo.webp"
              alt="A family photograph"
              width={599}
              height={604}
              sizes="16rem"
              className="my-8 h-auto w-[min(16rem,78%)]"
            />
            <p>
              We&rsquo;re telling the story now because stories like this one disappear if you
              don&rsquo;t.
            </p>
          </div>
        </div>
      </section>

      {/* now */}
      <section className="gutter py-20 sm:py-28">
        <div className="max-w-text">
          <p className="label">And now</p>
          <p className="mt-5 text-mute">
            Dorothy&rsquo;s isn&rsquo;t only a memory. It&rsquo;s a way of making things. Going
            forward, the shop becomes a small world of its own. Flowers, objects,
            clothing and writing, each one made the way Mom&nbsp;Mom would have made it:
            carefully, honestly, and only if it deserved to exist.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/shop" className="btn btn-solid">Shop the hats</Link>
            <Link href="/archive" className="btn btn-ghost">The archive</Link>
          </div>
          <Image
            src="/archive/newspaper-ad.webp"
            alt="The shop card"
            width={720}
            height={720}
            sizes="13rem"
            className="mt-16 h-auto w-[min(13rem,62%)]"
          />
        </div>
      </section>
    </div>
  );
}
