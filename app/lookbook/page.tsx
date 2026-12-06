import type { Metadata } from "next";
import Link from "next/link";
import { PlateFrame } from "@/components/LookFrame";
import { pageMeta } from "@/lib/meta";
import { LOOKBOOK } from "@/lib/lookbook";

export const metadata: Metadata = pageMeta({
  title: "Volume One, Glassboro",
  description: "Volume One, Glassboro. The shore, the flower shop, and the family.",
  path: "/lookbook",
  image: "/shore/cape-may-morning.webp",
});

export default function LookbookPage() {
  return (
    <div className="pt-[52px]">
      <header className="gutter pb-10 pt-16 sm:pb-16 sm:pt-24">
        <h1 className="serif text-[clamp(2.4rem,5vw,4rem)] leading-none tracking-[-0.03em]">
          Glassboro
        </h1>
      </header>

      <div className="space-y-10 pb-8 sm:space-y-16">
        {LOOKBOOK.map((block, index) => {
          if (block.kind === "bleed") {
            return (
              <PlateFrame
                key={block.plate.src}
                plate={block.plate}
                ratio="aspect-[3/2]"
                sizes="100vw"
                priority={index === 0}
              />
            );
          }
          if (block.kind === "pair") {
            return (
              <div key={block.plates[0].src} className="gutter grid grid-cols-1 gap-3 sm:grid-cols-2">
                {block.plates.map((plate) => (
                  <PlateFrame
                    key={plate.src}
                    plate={plate}
                    ratio="aspect-[4/5]"
                    sizes="(min-width:640px) 50vw, 100vw"
                  />
                ))}
              </div>
            );
          }
          return (
            <div key={block.plate.src} className="gutter md:ml-[16vw] md:max-w-[32rem]">
              <PlateFrame plate={block.plate} ratio="aspect-[4/5]" sizes="(min-width:768px) 32rem, 100vw" />
            </div>
          );
        })}
      </div>

      <section className="gutter max-w-text py-16 text-mute sm:py-24">
        <p>
          <Link href="/shop" className="link-on text-ink">Shop</Link>
        </p>
        <p className="mt-10">
          Shore photographs by John Margolies, 1978 and 1979. Flower shop photographs by
          Gottscho-Schleisner, 29 November 1951. Both from the Library of Congress, no known
          restrictions on publication. The sign, the family photograph, and the shop card are
          from the Dorothy&rsquo;s archive.
        </p>
      </section>
    </div>
  );
}
