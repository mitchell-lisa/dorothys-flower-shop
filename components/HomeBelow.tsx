import Image from "next/image";
import Link from "next/link";
import { bySlug, productKind } from "@/lib/products";
import { ProductCard } from "./ProductCard";

const BAND = ["the-marine", "drive-through", "thornhill", "water-your-flowers"].flatMap((slug) => {
  const product = bySlug(slug);
  return product && productKind(product) === "hat" ? [product] : [];
});

export function HomeBelow() {
  return (
    <>
      <section className="bg-bone">
        <ul className="no-bar gutter flex gap-3 overflow-x-auto py-8 md:grid md:grid-cols-4 md:overflow-visible md:py-12">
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

      <Link href="/lookbook" aria-label="Volume One" className="relative block aspect-[3/2] w-full bg-bone">
        <Image
          src="/shore/michaels-storefront.webp"
          alt="A flower shop lit at night, 1951"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>

      <div className="gutter grid grid-cols-1 gap-3 py-3 sm:grid-cols-2">
        <Link href="/about" className="relative block aspect-[4/5] bg-bone">
          <Image
            src="/archive/family-photo.webp"
            alt="A photograph of the family around a table"
            fill
            sizes="(min-width:640px) 50vw, 100vw"
            className="object-contain"
          />
        </Link>
        <Link href="/lookbook" aria-label="Volume One" className="relative block aspect-[4/5] bg-bone">
          <Image
            src="/shore/cape-may-morning.webp"
            alt="Cape May in the morning, 1978"
            fill
            sizes="(min-width:640px) 50vw, 100vw"
            className="object-cover"
          />
        </Link>
      </div>

      <Link href="/archive" className="relative block bg-bone">
        <div className="relative mx-auto aspect-[4/3] w-full max-w-3xl">
          <Image
            src="/archive/sign.webp"
            alt="The original hand-painted shop sign"
            fill
            sizes="(min-width:768px) 48rem, 100vw"
            className="object-contain p-10 sm:p-16"
          />
        </div>
      </Link>

      <Link href="/lookbook" aria-label="Volume One" className="relative block aspect-[3/2] w-full bg-bone">
        <Image
          src="/shore/wildwood-motels.webp"
          alt="Boardwalk motels in Wildwood, 1978"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>
    </>
  );
}
