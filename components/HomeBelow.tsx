import Image from "next/image";
import Link from "next/link";
import { bySlug } from "@/lib/products";
import { ProductCard } from "./ProductCard";

const BAND = ["the-marine", "drive-through", "thornhill", "water-your-flowers"]
  .map((slug) => bySlug(slug))
  .filter((product) => product != null);

export function HomeBelow() {
  return (
    <>
      <section className="bg-bone">
        <div className="gutter flex items-baseline justify-between gap-4 py-5">
          <h2 className="label">Hats</h2>
          <Link href="/shop" className="label link-quiet text-mute">
            All eleven
          </Link>
        </div>
        <ul className="no-bar gutter flex gap-3 overflow-x-auto pb-12 md:grid md:grid-cols-4 md:overflow-visible md:pb-16">
          {BAND.map((product, index) => (
            <li key={product.slug} className="w-[72vw] shrink-0 md:w-auto">
              <ProductCard
                product={product}
                priority={index === 0}
                sizes="(min-width:768px) 25vw, 72vw"
              />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="gutter flex items-baseline justify-between gap-4 py-5">
          <h2 className="label text-forest">Volume One</h2>
          <p className="label text-mute">Glassboro</p>
        </div>
        <div className="relative aspect-[3/2] w-full bg-bone">
          <Image
            src="/editorial/umbrellas-wide.webp"
            alt="Rows of yellow beach umbrellas under a deep blue sky, a stand-in for the Glassboro film"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <p className="gutter py-3 label text-mute">
          Main Street, morning. Stand-in, ready for the Glassboro film.
        </p>
        <div className="gutter grid grid-cols-1 gap-3 sm:grid-cols-2">
          <figure>
            <div className="well aspect-[4/5]">
              <Image
                src="/archive/family-photo.webp"
                alt="A photograph of the family around a table"
                fill
                sizes="(min-width:640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 label">
              <Link href="/shop/water-your-flowers" className="link-quiet">
                Water Your Flowers, Blue Teal / Birch / Navy
              </Link>
            </figcaption>
          </figure>
          <figure>
            <div className="well aspect-[4/5]">
              <Image
                src="/editorial/vespa-wide.webp"
                alt="Archive photograph held for the Glassboro film"
                fill
                sizes="(min-width:640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 label">
              <Link href="/shop/ri" className="link-quiet">
                RI, Navy / Orange
              </Link>
            </figcaption>
          </figure>
        </div>
        <div className="gutter flex items-baseline justify-between py-8">
          <p className="serif text-[clamp(1.6rem,3vw,2.4rem)] leading-none tracking-[-0.03em]">
            Volume One, Glassboro
          </p>
          <Link href="/lookbook" className="label link-quiet">
            See Volume One
          </Link>
        </div>
      </section>

      <section className="bg-bone">
        <div className="grid items-center gap-8 gutter py-16 sm:grid-cols-[1.1fr_1fr] sm:py-24">
          <div className="well aspect-[4/3]">
            <Image
              src="/archive/sign.webp"
              alt="The original hand-painted shop sign"
              fill
              sizes="(min-width:640px) 50vw, 100vw"
              className="object-contain p-8"
            />
          </div>
          <div className="max-w-text">
            <h2 className="label text-walnut">The shop</h2>
            <p className="serif mt-4 text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.03em]">
              The letters over the door on North Main Street, still the mark on every hat.
            </p>
            <Link href="/about" className="label link-quiet mt-6 inline-block">
              The story
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
