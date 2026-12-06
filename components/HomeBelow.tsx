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
          src="/volume/01-in-the-surf-wildwood-villas-villas-n-j.jpg"
          alt="People in the surf"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>

      <div className="grid grid-cols-1 sm:grid-cols-2">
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
            src="/volume/10-crowds-on-the-beach-wildwood-by-the-sea-n-j.jpg"
            alt="A crowded beach"
            fill
            sizes="(min-width:640px) 50vw, 100vw"
            className="object-cover"
          />
        </Link>
      </div>

      <Link href="/lookbook" aria-label="Volume One" className="relative block aspect-[3/2] w-full bg-bone">
        <Image
          src="/volume/12-dock-street-philadelphia-pa.jpg"
          alt="A produce market along a city street"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>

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
          src="/volume/02-easter-parade-on-the-boardwalk-atlantic-city-n-j.jpg"
          alt="A crowded boardwalk"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </Link>
    </>
  );
}
