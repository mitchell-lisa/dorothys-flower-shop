/** Volume One. Lively public-domain plates, with the family archive left in place. */

export type Plate = {
  src: string;
  alt: string;
  fit?: "cover" | "contain";
  href?: string;
};

export type LookBlock =
  | { kind: "bleed"; plate: Plate }
  | { kind: "archive"; plate: Plate };

const plate = (file: string, alt: string): Plate => ({
  src: `/volume/${file}`,
  alt,
});

export const LOOKBOOK: LookBlock[] = [
  { kind: "bleed", plate: plate("01-in-the-surf-wildwood-villas-villas-n-j.jpg", "People in the surf") },
  { kind: "bleed", plate: plate("02-easter-parade-on-the-boardwalk-atlantic-city-n-j.jpg", "A crowded boardwalk") },
  {
    kind: "archive",
    plate: {
      src: "/archive/family-photo.webp",
      alt: "A photograph of the family around a table",
      fit: "contain",
      href: "/about",
    },
  },
  { kind: "bleed", plate: plate("10-crowds-on-the-beach-wildwood-by-the-sea-n-j.jpg", "A crowded beach") },
  { kind: "bleed", plate: plate("03-italian-day-laborer-with-basket-of-beans-she-has.jpg", "A woman carrying a basket of beans from the field") },
  { kind: "bleed", plate: plate("05-on-the-beach-at-atlantic-city.jpg", "Bathers on a crowded beach") },
  {
    kind: "archive",
    plate: {
      src: "/archive/sign.webp",
      alt: "The original hand-painted Dorothy's Flower Shop sign",
      fit: "contain",
      href: "/archive",
    },
  },
  { kind: "bleed", plate: plate("08-bathers-atlantic-city-n-j.jpg", "Bathers standing in the wash") },
  { kind: "bleed", plate: plate("07-philadelphia-mummers-on-broad-st-new-year-s-day.jpg", "A New Year parade") },
  { kind: "bleed", plate: plate("12-dock-street-philadelphia-pa.jpg", "A produce market along a city street") },
  {
    kind: "archive",
    plate: {
      src: "/archive/newspaper-ad.webp",
      alt: "The shop card from 55 North Main Street",
      fit: "contain",
      href: "/archive",
    },
  },
  { kind: "bleed", plate: plate("09-bathing-in-the-surf-at-ocean-city-n-j.jpg", "Bathers in the surf") },
  { kind: "bleed", plate: plate("11-the-boardwalk-parade-atlantic-city-n-j.jpg", "A parade along the boardwalk") },
  { kind: "bleed", plate: plate("04-asbury-park-beach-near-casino.jpg", "A beach and a crowd") },
  { kind: "bleed", plate: plate("13-sunday-crowd-on-the-beach-at-asbury-park-n-j.jpg", "A Sunday crowd on the sand") },
  { kind: "bleed", plate: plate("06-on-the-beach-at-atlantic-city-n-j.jpg", "People gathered on the beach") },
  { kind: "bleed", plate: plate("14-hands-up-on-the-beach-at-atlantic-city-n-j.jpg", "Bathers with their hands up") },
  { kind: "bleed", plate: plate("15-weighting-baskets-of-beans-picked-by-day-laborer.jpg", "Baskets of beans being weighed") },
];
