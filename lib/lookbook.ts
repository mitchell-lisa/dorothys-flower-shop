/** Volume One. Vintage shore and florist plates, with the family archive woven through. */

export type Plate = {
  src: string;
  alt: string;
  fit?: "cover" | "contain";
  /** Family archive only. Shore and florist plates stay unlinked. */
  href?: string;
};

export type LookBlock =
  | { kind: "bleed"; plate: Plate }
  | { kind: "pair"; plates: [Plate, Plate] }
  | { kind: "offset"; plate: Plate };

const shore = (name: string, alt: string): Plate => ({
  src: `/shore/${name}.webp`,
  alt,
});

export const LOOKBOOK: LookBlock[] = [
  { kind: "bleed", plate: shore("cape-may-morning", "Cape May boardwalk in the morning, 1978") },
  {
    kind: "pair",
    plates: [
      {
        src: "/archive/family-photo.webp",
        alt: "A photograph of the family around a table",
        fit: "contain",
        href: "/about",
      },
      shore("michaels-interior", "Interior of a flower shop, 1951, flowers in buckets and on stands"),
    ],
  },
  { kind: "bleed", plate: shore("michaels-storefront", "A flower shop storefront at night, 1951, the window full of arrangements") },
  {
    kind: "pair",
    plates: [
      shore("wildwood-motels", "Boardwalk motels in Wildwood, New Jersey, 1978"),
      {
        src: "/archive/sign.webp",
        alt: "The original hand-painted Dorothy's Flower Shop sign",
        fit: "contain",
        href: "/archive",
      },
    ],
  },
  { kind: "bleed", plate: shore("wildwood-night", "The Wildwood boardwalk at night, 1978") },
  { kind: "offset", plate: shore("michaels-window", "Looking through the window of a flower shop, 1951") },
  {
    kind: "pair",
    plates: [
      shore("asbury-rides", "Beach, boardwalk, and rides in Asbury Park, 1978"),
      {
        src: "/archive/newspaper-ad.webp",
        alt: "The shop card from 55 North Main Street, Glassboro",
        fit: "contain",
        href: "/archive",
      },
    ],
  },
  { kind: "bleed", plate: shore("steel-pier", "Steeplechase Pier and the Steel Pier, Atlantic City, 1978") },
  {
    kind: "pair",
    plates: [
      shore("ocean-city-motel", "The Seano Motel, Ocean City, New Jersey, 1978"),
      shore("michaels-interior-2", "Another view inside a flower shop, 1951, lilies along the wall"),
    ],
  },
  { kind: "bleed", plate: shore("atlantic-city-night", "The Atlantic City boardwalk at night, 1978") },
  { kind: "offset", plate: shore("asbury-snack", "A beach snack bar in Asbury Park, 1978") },
  { kind: "bleed", plate: shore("seaside-heights", "The boardwalk past a motel in Seaside Heights, 1978") },
  { kind: "offset", plate: shore("absecon-motel", "A motel office in Absecon, New Jersey, 1979") },
];
