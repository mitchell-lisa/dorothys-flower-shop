/** Volume One plates. Every photograph already lives in the repo. None are generated hats. */

export type LookFrame = {
  src: string;
  alt: string;
  /** Product slug, when this plate is waiting on that hat. */
  hat?: string;
  caption: string;
  fit?: "cover" | "contain";
};

export type LookBlock =
  | { kind: "bleed"; frame: LookFrame }
  | { kind: "pair"; frames: [LookFrame, LookFrame] }
  | { kind: "offset"; frame: LookFrame }
  | { kind: "detail"; frame: LookFrame }
  | { kind: "archive"; frame: LookFrame };

const stand = "Stand-in, ready for the Glassboro film";

export const LOOKBOOK: LookBlock[] = [
  {
    kind: "bleed",
    frame: {
      src: "/editorial/umbrellas-wide.webp",
      alt: "Rows of yellow beach umbrellas under a deep blue sky",
      hat: "the-marine",
      caption: `Main Street, morning. ${stand}`,
    },
  },
  {
    kind: "pair",
    frames: [
      {
        src: "/opening/door-tall.webp",
        alt: "Archive photograph of a doorway, held for Volume One",
        hat: "drive-through",
        caption: `The window. ${stand}`,
      },
      {
        src: "/opening/stair-tall.webp",
        alt: "Archive photograph of a staircase, held for Volume One",
        hat: "thornhill",
        caption: `Early light. ${stand}`,
      },
    ],
  },
  {
    kind: "offset",
    frame: {
      src: "/archive/family-photo.webp",
      alt: "A photograph of the family around a table",
      hat: "water-your-flowers",
      caption: `The table. ${stand}`,
    },
  },
  {
    kind: "detail",
    frame: {
      src: "/garden/flower-01.webp",
      alt: "A flower from the Dorothy's garden plates",
      hat: "retro-green",
      caption: `Garden, late day. ${stand}`,
    },
  },
  {
    kind: "bleed",
    frame: {
      src: "/editorial/vespa-wide.webp",
      alt: "Archive photograph held for the Glassboro film",
      hat: "ri",
      caption: `The block. ${stand}`,
    },
  },
  {
    kind: "pair",
    frames: [
      {
        src: "/opening/traveller-tall.webp",
        alt: "Archive photograph held for the Glassboro film",
        hat: "working-mans",
        caption: `Loading dock, midday. ${stand}`,
      },
      {
        src: "/opening/ship-tall.webp",
        alt: "Archive photograph held for the Glassboro film",
        hat: "closing-time",
        caption: `End of the day. ${stand}`,
      },
    ],
  },
  {
    kind: "bleed",
    frame: {
      src: "/editorial/court-editorial.webp",
      alt: "An empty clay tennis court with weeds growing through it",
      caption: `A quiet lot. ${stand}`,
    },
  },
  {
    kind: "detail",
    frame: {
      src: "/garden/flower-02.webp",
      alt: "A flower from the Dorothy's garden plates",
      hat: "wine",
      caption: `Bucket light. ${stand}`,
    },
  },
  {
    kind: "archive",
    frame: {
      src: "/archive/sign.webp",
      alt: "The original hand-painted Dorothy's Flower Shop sign",
      caption: "The sign, 55 North Main Street. From the archive.",
      fit: "contain",
    },
  },
  {
    kind: "offset",
    frame: {
      src: "/opening/harbour-tall.webp",
      alt: "Archive photograph held for the Glassboro film",
      hat: "evergreen",
      caption: `After the shop closed. ${stand}`,
    },
  },
  {
    kind: "offset",
    frame: {
      src: "/opening/theatre-tall.webp",
      alt: "Archive photograph held for the Glassboro film",
      hat: "tobacco",
      caption: `The heavy cloth. ${stand}`,
    },
  },
  {
    kind: "detail",
    frame: {
      src: "/garden/flower-03.webp",
      alt: "A flower from the Dorothy's garden plates",
      caption: `A stem, held. ${stand}`,
    },
  },
  {
    kind: "bleed",
    frame: {
      src: "/editorial/steps-wide.webp",
      alt: "Cafe tables and chairs set out on a wide stone staircase",
      caption: `The old country, kept beside the new plates. ${stand}`,
    },
  },
  {
    kind: "pair",
    frames: [
      {
        src: "/opening/door-wide.webp",
        alt: "Archive photograph held for the Glassboro film",
        caption: `Doorway, wider. ${stand}`,
      },
      {
        src: "/garden/flower-04.webp",
        alt: "A flower from the Dorothy's garden plates",
        caption: `Another stem. ${stand}`,
      },
    ],
  },
  {
    kind: "bleed",
    frame: {
      src: "/editorial/rowboat-wide.webp",
      alt: "A red rescue rowboat on an empty pebble beach",
      caption: `Last plate. ${stand}`,
    },
  },
  {
    kind: "detail",
    frame: {
      src: "/archive/newspaper-ad.webp",
      alt: "The shop's printed card: Dorothy's Flower Shop, 55 North Main Street, Glassboro, N.J.",
      caption: "The card. 55 North Main Street, Glassboro, N.J.",
      fit: "contain",
    },
  },
];
