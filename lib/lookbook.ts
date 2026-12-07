/** Volume One. Featured family slides, with the shop's own archive plates left in place. */

import { FEATURED, type FamilySlide } from "@/lib/family-slides";

export type Plate = {
  src: string;
  alt: string;
  fit?: "cover" | "contain";
  href?: string;
  date?: string;
  w?: number;
  h?: number;
};

export type LookBlock =
  | { kind: "bleed"; plate: Plate }
  | { kind: "archive"; plate: Plate };

const family: LookBlock = {
  kind: "archive",
  plate: {
    src: "/archive/family-photo.webp",
    alt: "A photograph of the family around a table",
    fit: "contain",
    href: "/about",
  },
};

const sign: LookBlock = {
  kind: "archive",
  plate: {
    src: "/archive/sign.webp",
    alt: "The original hand-painted Dorothy's Flower Shop sign",
    fit: "contain",
    href: "/archive",
  },
};

const card: LookBlock = {
  kind: "archive",
  plate: {
    src: "/archive/newspaper-ad.webp",
    alt: "The shop card from 55 North Main Street",
    fit: "contain",
    href: "/archive",
  },
};

function bleed(slide: FamilySlide): LookBlock {
  return {
    kind: "bleed",
    plate: {
      src: slide.src,
      alt: "A family photograph",
      w: slide.w,
      h: slide.h,
      date: slide.date,
    },
  };
}

/** Archive plates sit where the old volume broke for them: after two, five, and eight slides. */
const ARCHIVE_AT: Record<number, LookBlock> = {
  2: family,
  5: sign,
  8: card,
};

export const LOOKBOOK: LookBlock[] = FEATURED.flatMap((slide, index) => {
  const block = bleed(slide);
  const archive = ARCHIVE_AT[index];
  return archive ? [archive, block] : [block];
});

export const LOOKBOOK_IMAGE = FEATURED[0]?.src ?? "/archive/family-photo.webp";
