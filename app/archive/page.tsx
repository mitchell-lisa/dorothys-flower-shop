import type { Metadata } from "next";
import Image from "next/image";
import { ArchiveView } from "@/components/archive/ArchiveView";
import { fullUrl } from "@/lib/slide-media";
import { archiveShareSlide, featuredFrames, theRoll } from "@/lib/slides";

const share = archiveShareSlide();
const shareWidth = 1600;
const shareHeight = Math.round((shareWidth * share.h) / share.w);

export const metadata: Metadata = {
  title: "The archive",
  description: "Family slides, 1968 to 1981.",
  openGraph: {
    title: "The archive",
    description: "Family slides, 1968 to 1981.",
    images: [
      {
        url: fullUrl(share.file),
        width: shareWidth,
        height: shareHeight,
        alt: share.date ?? "A family slide",
      },
    ],
  },
};

const PLATES = [
  {
    src: "/archive/sign.webp",
    title: "The Sign.",
    alt: "The original hand-painted Dorothy's Flower Shop sign",
    note: "Hand-painted, cream and sage, with the phone number underneath. Every hat in the shop comes from this board.",
    contain: true,
  },
  {
    src: "/archive/newspaper-ad.webp",
    title: "The Card.",
    alt: "The shop's printed card: Dorothy's Flower Shop, 55 North Main Street, Glassboro, N.J.",
    note: "55 North Main Street, Glassboro, N.J. 881-6905. The whole business, on one piece of card.",
    contain: true,
  },
  {
    src: "/archive/photo-1.webp",
    title: "The Crossing.",
    alt: "A handwritten record of Pasquale Lisa's passage from Sicily to America in 1906",
    note: "Pasquale Lisa. Born 7 July 1888, Torre Grotta, Messina. Left Naples aboard the steamship Italia, 14 June 1906. New York, the 28th. Barnesboro, Pennsylvania, the 29th, at 10.55 in the morning.",
    contain: false,
  },
  {
    src: "/archive/family-photo.webp",
    title: "The Family.",
    alt: "A photograph of the family around a table",
    note: "Everyone at one table, which is how most of the decisions got made.",
    contain: false,
  },
];

export default function ArchivePage() {
  return (
    <>
      <div className="gutter flex items-baseline justify-between gap-4 border-b border-rule py-4">
        <h1 className="label">The archive</h1>
        <p className="label shrink-0 text-mute">1968-1981</p>
      </div>

      <div className="gutter pt-8">
        <ArchiveView featured={featuredFrames()} roll={theRoll()} />
      </div>

      <section className="gutter pt-20 sm:pt-24">
        <ul className="grid grid-cols-1 gap-x-3 gap-y-12 md:grid-cols-2">
          {PLATES.map((plate) => (
            <li key={plate.src}>
              <figure>
                <div className="well aspect-[4/3] bg-bone">
                  <Image
                    src={plate.src}
                    alt={plate.alt}
                    fill
                    sizes="(min-width:768px) 50vw, 100vw"
                    className={plate.contain ? "object-contain p-10" : "object-cover"}
                  />
                </div>
                <figcaption className="mt-3">
                  <span className="label">{plate.title}</span>
                  <p className="mt-2 max-w-text text-mute">{plate.note}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
