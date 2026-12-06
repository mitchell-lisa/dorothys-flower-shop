import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mount } from "@/components/archive/Mount";
import { SlideGrid } from "@/components/archive/SlideGrid";
import { countLabel, fullUrl } from "@/lib/slide-media";
import {
  SLIDE_COUNT,
  allCategories,
  archiveShareSlide,
  bestSelection,
  shopFinds,
} from "@/lib/slides";

const share = archiveShareSlide();
const shareWidth = 1600;
const shareHeight = Math.round((shareWidth * share.h) / share.w);

export const metadata: Metadata = {
  title: "From the family archive",
  description:
    "Five hundred and ninety family slides, 1968 to 1981. Kodachrome and Ektachrome of the family, weddings, trips, parades, and Dorothy's Flower Shop on North Main Street.",
  openGraph: {
    title: "From the family archive",
    description:
      "Kodachrome and Ektachrome, 1968 to 1981. Family, weddings, and the shop.",
    images: [
      {
        url: fullUrl(share.file),
        width: shareWidth,
        height: shareHeight,
        alt: share.caption,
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
  const best = bestSelection();
  const shop = shopFinds();
  const categories = allCategories();

  return (
    <>
      <div className="gutter flex items-baseline justify-between gap-4 border-b border-rule py-4">
        <h1 className="label">From the family archive</h1>
        <p className="label shrink-0 tabular-nums text-mute">{SLIDE_COUNT} slides</p>
      </div>

      <section className="gutter pt-10">
        <p className="max-w-text font-serif text-[1.35rem] font-medium leading-snug sm:text-[1.6rem]">
          Kodachrome and Ektachrome, 1968 to 1981.
        </p>
        <p className="mt-4 max-w-text text-mute">
          Family, weddings, ball games, trips, parades, and the shop on North Main
          Street. The boxes were opened, the mounts read, and the pictures put back
          in the order they were taken.
        </p>
        <p className="mt-6 label">
          <a href="#kept" className="link-quiet">
            The sign and the papers
          </a>
        </p>
      </section>

      <section className="gutter pt-14 sm:pt-16" aria-labelledby="selection-heading">
        <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
          <h2 id="selection-heading" className="label">
            A selection
          </h2>
          <p className="label tabular-nums text-mute">{best.length}</p>
        </div>
        <p className="mt-4 max-w-text text-mute">
          Set aside while the boxes were sorted.{" "}
          <a href="#shop" className="link-quiet text-ink">
            The shop
          </a>{" "}
          has its own shelf, below.
        </p>
        <div className="mt-8">
          <SlideGrid slides={best} preview={12} />
        </div>
      </section>

      <section id="shop" className="mt-16 scroll-mt-20 bg-shade py-14 sm:mt-20 sm:py-16" aria-labelledby="shop-heading">
        <div className="gutter">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
            <h2 id="shop-heading" className="label">
              Dorothy&rsquo;s shop
            </h2>
            <p className="label tabular-nums text-mute">{shop.length}</p>
          </div>
          <p className="mt-4 max-w-text text-mute">
            The van, the cooler, the pegboard wall. Sympathy pieces and Easter
            lilies. {countLabel(shop.length)} of the shop itself, from March 1976,
            and a few the mounts never dated.
          </p>
          <div className="mt-8">
            <SlideGrid slides={shop} />
          </div>
        </div>
      </section>

      <section className="gutter pt-16 sm:pt-20" aria-labelledby="browse-heading">
        <h2 id="browse-heading" className="label">
          Browse
        </h2>
        <p className="mt-4 max-w-text text-mute">
          Seven subjects. Open one, then the day it belongs to, or the year.
        </p>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/archive/${c.slug}`}
                className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <Mount slide={c.cover} decorative priority={i < 2} />
                <span className="mt-3 block font-serif text-[1.12rem] leading-snug">
                  {c.name}
                </span>
                <span className="mt-1 block label-sm text-mute">
                  {countLabel(c.count)} · {c.span}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="kept" className="gutter scroll-mt-20 pt-20 sm:pt-24" aria-labelledby="kept-heading">
        <div className="border-b border-rule pb-3">
          <h2 id="kept-heading" className="label">
            What the shop left behind
          </h2>
        </div>
        <p className="mt-4 max-w-text text-mute">
          The original sign. The card with the street address on it. A photograph
          of the family. A crossing from Sicily, written out by hand in 1906.
        </p>
        <ul className="mt-10 grid grid-cols-1 gap-x-3 gap-y-12 md:grid-cols-2">
          {PLATES.map((p) => (
            <li key={p.src}>
              <figure>
                <div className="well aspect-[4/3] bg-bone">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width:768px) 50vw, 100vw"
                    className={p.contain ? "object-contain p-10" : "object-cover"}
                  />
                </div>
                <figcaption className="mt-3">
                  <span className="label">{p.title}</span>
                  <p className="mt-2 max-w-text text-mute">{p.note}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
