import type { Metadata } from "next";
import Link from "next/link";
import { FrameFigure } from "@/components/LookFrame";
import { pageMeta } from "@/lib/meta";
import { LOOKBOOK } from "@/lib/lookbook";

export const metadata: Metadata = pageMeta({
  title: "Volume One, Glassboro",
  description:
    "Volume One, Glassboro. An editorial sequence for the hats of Dorothy's Flower Shop. Plates are stand-ins until the film shoot lands. No prices on this page.",
  path: "/lookbook",
  image: "/editorial/umbrellas-wide.webp",
});

export default function LookbookPage() {
  return (
    <div className="pt-[52px]">
      <header className="gutter max-w-[40rem] py-16 sm:py-24">
        <p className="label text-forest">Volume One</p>
        <h1 className="serif mt-4 text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.92] tracking-[-0.03em]">
          Glassboro
        </h1>
        <div className="mt-6 h-px w-16 bg-oxblood" />
        <p className="mt-6 text-mute">
          A South Jersey sequence for the hats: the shop&rsquo;s block, a loading dock,
          the garden, the kitchen table. These plates are stand-ins from the archive
          and the garden, framed and captioned, ready to swap when the Glassboro film lands.
        </p>
      </header>

      <div className="space-y-16 pb-8 sm:space-y-24">
        {LOOKBOOK.map((block, index) => {
          if (block.kind === "bleed") {
            return (
              <FrameFigure
                key={block.frame.src + index}
                frame={block.frame}
                ratio="aspect-[3/2]"
                sizes="100vw"
                priority={index === 0}
                padCaption
              />
            );
          }
          if (block.kind === "pair") {
            return (
              <div key={block.frames[0].src} className="gutter grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-3">
                {block.frames.map((frame) => (
                  <FrameFigure
                    key={frame.src}
                    frame={frame}
                    ratio="aspect-[4/5]"
                    sizes="(min-width:640px) 50vw, 100vw"
                  />
                ))}
              </div>
            );
          }
          if (block.kind === "offset") {
            return (
              <div key={block.frame.src} className="gutter md:ml-[14vw] md:max-w-[26rem]">
                <FrameFigure frame={block.frame} ratio="aspect-[4/5]" sizes="(min-width:768px) 26rem, 100vw" />
              </div>
            );
          }
          if (block.kind === "archive") {
            return (
              <div key={block.frame.src} className="gutter mx-auto max-w-3xl">
                <FrameFigure frame={block.frame} ratio="aspect-[4/3]" sizes="(min-width:768px) 48rem, 100vw" />
              </div>
            );
          }
          return (
            <div key={block.frame.src} className="gutter max-w-md">
              <FrameFigure frame={block.frame} ratio="aspect-square" sizes="(min-width:768px) 28rem, 100vw" />
            </div>
          );
        })}
      </div>

      <section className="gutter flex flex-col items-start gap-6 py-20 sm:py-28">
        <p className="serif text-[clamp(1.8rem,3vw,2.6rem)] leading-none tracking-[-0.03em]">
          The hats are in the shop.
        </p>
        <Link href="/shop" className="btn btn-solid">See the hats</Link>
      </section>
    </div>
  );
}
