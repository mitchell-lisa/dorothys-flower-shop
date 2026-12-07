import type { Metadata } from "next";
import Link from "next/link";
import { PlateFrame } from "@/components/LookFrame";
import { pageMeta } from "@/lib/meta";
import { LOOKBOOK, LOOKBOOK_IMAGE } from "@/lib/lookbook";

export const metadata: Metadata = pageMeta({
  title: "Volume One, Glassboro",
  description: "Volume One, Glassboro.",
  path: "/lookbook",
  image: LOOKBOOK_IMAGE,
});

export default function LookbookPage() {
  return (
    <div className="pt-[52px]">
      <header className="gutter pb-8 pt-16 sm:pb-12 sm:pt-24">
        <h1 className="serif text-[clamp(2.4rem,5vw,4rem)] leading-none tracking-[-0.03em]">
          Glassboro
        </h1>
      </header>

      <div className="space-y-3 sm:space-y-4">
        {LOOKBOOK.map((block, index) => {
          if (block.kind === "archive") {
            return (
              <div key={block.plate.src} className="bg-bone py-6 sm:py-10">
                <div className="mx-auto w-full max-w-4xl">
                  <PlateFrame plate={block.plate} ratio="aspect-[4/3]" sizes="(min-width:768px) 56rem, 100vw" />
                </div>
              </div>
            );
          }
          return (
            <figure key={block.plate.src}>
              <PlateFrame
                plate={block.plate}
                ratio="aspect-[3/2]"
                sizes="100vw"
                priority={index === 0}
              />
              {block.plate.date ? (
                <p className="gutter py-2 text-mute">{block.plate.date}</p>
              ) : null}
            </figure>
          );
        })}
      </div>

      <p className="gutter py-16 sm:py-24">
        <Link href="/shop" className="link-on">Shop</Link>
      </p>
    </div>
  );
}
