import type { Fulfillment, Product } from "./products";

/**
 * Family Archive Collection, pieces 001 to 020.
 * Sold from the shop. Fulfilled by the shop, never by Printful or Apliiq:
 * provider is manual, and there is no supplier product id to route.
 */

const TOPS = ["XS", "S", "M", "L", "XL", "XXL"];
const WOMENS = ["XS", "S", "M", "L", "XL"];
const WAIST = ["28", "30", "32", "34", "36", "38"];
const JEAN = ["24", "25", "26", "27", "28", "29", "30", "31", "32"];

const LABEL = "No exterior logo. The Dorothy's wordmark is woven on an ivory label inside.";

function manual(sku: string, color: string): Fulfillment {
  return {
    provider: "manual",
    blankModel: "Family Archive Collection",
    colorway: color,
    sku,
    variantEnv: "MANUAL_NO_SUPPLIER",
  };
}

function piece(
  partial: Omit<Product, "kind" | "inStock" | "images" | "fulfillment" | "blank" | "closure" | "decoration"> & {
    views: string[];
  },
): Product {
  const { views, ...rest } = partial;
  return {
    ...rest,
    kind: "apparel",
    blank: null,
    closure: null,
    decoration: "Ivory interior woven label",
    ground: "#F6F6F6",
    inStock: true,
    views,
    images: { front: views[0], angle: views[1] ?? views[0] },
    fulfillment: manual(rest.no === "001" ? "DFS-FAC-001" : `DFS-FAC-${rest.no}`, rest.color),
  };
}

const view = (slug: string, n: number) =>
  Array.from({ length: n }, (_, i) => `/collection/${slug}-${i + 1}.webp`);

export const COLLECTION: Product[] = [
  piece({
    slug: "the-vacation-stripe-tee",
    name: "The Vacation Stripe Tee",
    no: "001",
    audience: "unisex",
    sizes: TOPS,
    price: 68,
    color: "Navy / Ivory",
    fit: "XS to XXL. A straight body, with the sleeve above the elbow. Take your usual size.",
    material: "Cotton jersey",
    ground: "#e5ddd2",
    short:
      "A navy and ivory stripe tee drawn from the family summers of the 1960s and 70s. Heavy cotton jersey, cut straight, with nothing on the outside but the cloth.",
    story:
      "A navy and ivory stripe tee drawn from the family summers of the 1960s and 70s. Heavy cotton jersey, cut straight, with nothing on the outside but the cloth.",
    details: ["Heavy cotton jersey.", "Straight unisex fit.", "Made to order.", LABEL],
    views: view("the-vacation-stripe-tee", 4),
  }),
  piece({
    slug: "the-sunday-polo",
    name: "The Sunday Polo",
    no: "002",
    audience: "men",
    sizes: TOPS,
    price: 110,
    color: "Dusty Blue",
    fit: "XS to XXL. Men's fit, with a soft collar. Take your usual size.",
    material: "Cotton knit",
    ground: "#e8e1d6",
    short:
      "A dusty blue polo with the ease of a Sunday shirt from the archive, cut for now. Cotton knit, with a soft collar and no mark on the outside.",
    story:
      "A dusty blue polo with the ease of a Sunday shirt from the archive, cut for now. Cotton knit, with a soft collar and no mark on the outside.",
    details: ["Cotton knit.", "Men's fit.", "Made to order.", LABEL],
    views: view("the-sunday-polo", 5),
  }),
  piece({
    slug: "the-family-picnic-shirt",
    name: "The Family Picnic Shirt",
    no: "003",
    audience: "men",
    sizes: TOPS,
    price: 135,
    color: "Blue / Tan Plaid",
    fit: "XS to XXL. A camp collar and a straight body. Take your usual size.",
    material: "Cotton",
    ground: "#ede1d7",
    short:
      "A blue and tan plaid shirt from the picnic photographs, in a camp cut meant for now. Cotton, worn open or buttoned, with the wordmark kept inside.",
    story:
      "A blue and tan plaid shirt from the picnic photographs, in a camp cut meant for now. Cotton, worn open or buttoned, with the wordmark kept inside.",
    details: ["Cotton.", "Men's camp collar.", "Made to order.", LABEL],
    views: view("the-family-picnic-shirt", 5),
  }),
  piece({
    slug: "the-linen-trouser",
    name: "The Linen Trouser",
    no: "004",
    audience: "men",
    sizes: WAIST,
    price: 175,
    color: "Natural Ivory",
    fit: "Waist 28 to 38. Pleated, with a full straight leg. If you are between sizes, take the larger waist.",
    material: "Linen",
    ground: "#e7dacc",
    short:
      "A natural ivory trouser in linen, cut full through the leg the way the archive pictures them. Pleated, with a clean front and no exterior mark.",
    story:
      "A natural ivory trouser in linen, cut full through the leg the way the archive pictures them. Pleated, with a clean front and no exterior mark.",
    details: ["Linen.", "Men's pleated trouser, full leg.", "Made to order.", LABEL],
    views: view("the-linen-trouser", 4),
  }),
  piece({
    slug: "the-waxed-field-jacket",
    name: "The Waxed Field Jacket",
    no: "005",
    audience: "men",
    sizes: TOPS,
    price: 395,
    color: "Dark Brown",
    fit: "XS to XXL. Men's fit, room enough for a sweater. Take your usual size.",
    material: "Waxed cotton",
    ground: "#efe3d9",
    short:
      "A dark brown field jacket in waxed cotton, with a corduroy collar and a plaid lining. Cut from the work coats in the family photographs, and left unmarked on the outside.",
    story:
      "A dark brown field jacket in waxed cotton, with a corduroy collar and a plaid lining. Cut from the work coats in the family photographs, and left unmarked on the outside.",
    details: ["Waxed cotton, with a corduroy collar.", "Men's fit.", "Made to order.", LABEL],
    views: view("the-waxed-field-jacket", 5),
  }),
  piece({
    slug: "the-seaside-swim-short",
    name: "The Seaside Swim Short",
    no: "006",
    audience: "men",
    sizes: WAIST,
    price: 95,
    color: "Olive Green",
    fit: "Waist 28 to 38. Mid thigh, with a drawcord. If you are between sizes, take the larger waist.",
    material: "Woven shell, mesh lining",
    ground: "#ebdfd6",
    short:
      "An olive swim short with a drawcord waist and a mesh lining, cut to mid thigh. The color is the muted green of the old seaside pictures.",
    story:
      "An olive swim short with a drawcord waist and a mesh lining, cut to mid thigh. The color is the muted green of the old seaside pictures.",
    details: ["Woven shell with a mesh lining.", "Men's waist, mid thigh.", "Made to order.", LABEL],
    views: view("the-seaside-swim-short", 5),
  }),
  piece({
    slug: "the-archive-crewneck",
    name: "The Archive Crewneck",
    no: "007",
    audience: "unisex",
    sizes: TOPS,
    price: 145,
    color: "Cream",
    fit: "XS to XXL. A little room through the body. Take your usual size.",
    material: "Cotton knit",
    ground: "#eee2d8",
    short:
      "A cream crewneck in a cotton knit, plain on purpose. The sort of sweater that sits in the background of the family pictures, cut with a little room.",
    story:
      "A cream crewneck in a cotton knit, plain on purpose. The sort of sweater that sits in the background of the family pictures, cut with a little room.",
    details: ["Cotton knit.", "Unisex fit, with a little room.", "Made to order.", LABEL],
    views: view("the-archive-crewneck", 5),
  }),
  piece({
    slug: "the-espresso-chino",
    name: "The Espresso Chino",
    no: "008",
    audience: "men",
    sizes: WAIST,
    price: 165,
    color: "Espresso Brown",
    fit: "Waist 28 to 38. Straight through the leg. If you are between sizes, take the larger waist.",
    material: "Cotton twill",
    ground: "#ebdbd0",
    short:
      "An espresso chino in cotton twill, straight through the leg. A quieter brown than the work jackets, and unmarked on the outside.",
    story:
      "An espresso chino in cotton twill, straight through the leg. A quieter brown than the work jackets, and unmarked on the outside.",
    details: ["Cotton twill.", "Men's straight leg.", "Made to order.", LABEL],
    views: view("the-espresso-chino", 5),
  }),
  piece({
    slug: "the-womens-garden-dress",
    name: "The Women's Garden Dress",
    no: "009",
    audience: "women",
    sizes: WOMENS,
    price: 225,
    color: "Ivory / Blue Floral",
    fit: "XS to XL. Square neck, full skirt. Take your usual size.",
    material: "Cotton",
    ground: "#e4d6ca",
    short:
      "An ivory dress with a small blue floral, a square neck, and a full skirt. It follows the garden dresses in the archive, in a silhouette meant to be worn now.",
    story:
      "An ivory dress with a small blue floral, a square neck, and a full skirt. It follows the garden dresses in the archive, in a silhouette meant to be worn now.",
    details: ["Cotton.", "Women's fit, square neck, full skirt.", "Made to order.", LABEL],
    views: view("the-womens-garden-dress", 4),
  }),
  piece({
    slug: "the-ivory-cardigan",
    name: "The Ivory Cardigan",
    no: "010",
    audience: "women",
    sizes: WOMENS,
    price: 185,
    color: "Ivory",
    fit: "XS to XL. A fine knit, buttoned, with a round neck. Take your usual size.",
    material: "Cotton knit",
    ground: "#eddecf",
    short:
      "An ivory cardigan in a fine cotton knit, buttoned, with a round neck. Quiet enough to wear over the dress or on its own.",
    story:
      "An ivory cardigan in a fine cotton knit, buttoned, with a round neck. Quiet enough to wear over the dress or on its own.",
    details: ["Cotton knit.", "Women's fit.", "Made to order.", LABEL],
    views: view("the-ivory-cardigan", 5),
  }),
  piece({
    slug: "the-burgundy-club-jacket",
    name: "The Burgundy Club Jacket",
    no: "011",
    audience: "unisex",
    sizes: TOPS,
    price: 325,
    color: "Burgundy / Ivory",
    fit: "XS to XXL. Unisex, with an elastic hem. Take your usual size.",
    material: "Cotton twill",
    ground: "#e2d2c5",
    short:
      "A burgundy jacket with an ivory line along the shoulder, cut like the club jackets in the later photographs. Zip front, and nothing printed on the outside.",
    story:
      "A burgundy jacket with an ivory line along the shoulder, cut like the club jackets in the later photographs. Zip front, and nothing printed on the outside.",
    details: ["Cotton twill.", "Unisex fit, zip front.", "Made to order.", LABEL],
    views: view("the-burgundy-club-jacket", 5),
  }),
  piece({
    slug: "the-alumni-jersey",
    name: "The Alumni Jersey",
    no: "012",
    audience: "unisex",
    sizes: TOPS,
    price: 125,
    color: "Mustard / Ivory",
    fit: "XS to XXL. A deep v neck and a straight body. Take your usual size.",
    material: "Cotton jersey",
    ground: "#e5d0c3",
    short:
      "A mustard jersey with ivory stripes at the sleeve and a deep v at the neck. It borrows the school shirts of the 1970s and 80s, without a number or a name on the chest.",
    story:
      "A mustard jersey with ivory stripes at the sleeve and a deep v at the neck. It borrows the school shirts of the 1970s and 80s, without a number or a name on the chest.",
    details: ["Cotton jersey.", "Unisex fit.", "Made to order.", LABEL],
    views: view("the-alumni-jersey", 5),
  }),
  piece({
    slug: "the-womens-seaside-one-piece",
    name: "The Women's Seaside One-Piece",
    no: "013",
    audience: "women",
    sizes: WOMENS,
    price: 135,
    color: "Navy / Ivory",
    fit: "XS to XL. Cut close through the body. Take your usual size.",
    material: "Swim cloth",
    ground: "#e9d1be",
    short:
      "A navy one-piece with ivory binding at the neck and the straps. Cut close, in the shape of the swimsuits in the seaside pictures.",
    story:
      "A navy one-piece with ivory binding at the neck and the straps. Cut close, in the shape of the swimsuits in the seaside pictures.",
    details: ["Smooth swim cloth with ivory binding.", "Women's fit, cut close.", "Made to order.", LABEL],
    views: view("the-womens-seaside-one-piece", 5),
  }),
  piece({
    slug: "the-womens-riviera-short",
    name: "The Women's Riviera Short",
    no: "014",
    audience: "women",
    sizes: WOMENS,
    price: 110,
    color: "Tobacco Brown",
    fit: "XS to XL. Sits at the waist, with a pressed pleat. Take your usual size.",
    material: "Cotton",
    ground: "#e7d3c3",
    short:
      "A tobacco brown short with a pressed pleat, cut to sit at the waist. The color is the brown of the old suitcases, not a new one.",
    story:
      "A tobacco brown short with a pressed pleat, cut to sit at the waist. The color is the brown of the old suitcases, not a new one.",
    details: ["Cotton.", "Women's fit, waist, pressed pleat.", "Made to order.", LABEL],
    views: view("the-womens-riviera-short", 5),
  }),
  piece({
    slug: "the-orchard-blouse",
    name: "The Orchard Blouse",
    no: "015",
    audience: "women",
    sizes: WOMENS,
    price: 145,
    color: "Ivory",
    fit: "XS to XL. A collar and a short sleeve. Take your usual size.",
    material: "Eyelet cotton",
    ground: "#e8ccbd",
    short:
      "An ivory blouse in eyelet cotton, with a collar and a short sleeve. Light, and left plain on the outside.",
    story:
      "An ivory blouse in eyelet cotton, with a collar and a short sleeve. Light, and left plain on the outside.",
    details: ["Eyelet cotton.", "Women's fit.", "Made to order.", LABEL],
    views: view("the-orchard-blouse", 5),
  }),
  piece({
    slug: "the-chocolate-cardigan",
    name: "The Chocolate Cardigan",
    no: "016",
    audience: "women",
    sizes: WOMENS,
    price: 185,
    color: "Chocolate Brown",
    fit: "XS to XL. Buttoned, with a round neck. Take your usual size.",
    material: "Cotton knit",
    ground: "#e9d4bd",
    short:
      "A chocolate cardigan in a cotton knit, buttoned to the neck. The brown is closer to cocoa than to black, which is how the archive wears it.",
    story:
      "A chocolate cardigan in a cotton knit, buttoned to the neck. The brown is closer to cocoa than to black, which is how the archive wears it.",
    details: ["Cotton knit.", "Women's fit.", "Made to order.", LABEL],
    views: view("the-chocolate-cardigan", 5),
  }),
  piece({
    slug: "the-riverside-rugby",
    name: "The Riverside Rugby",
    no: "017",
    audience: "unisex",
    sizes: TOPS,
    price: 155,
    color: "Forest Green / Ivory",
    fit: "XS to XXL. Room through the body, the way a rugby is cut. Take your usual size.",
    material: "Cotton",
    ground: "#e7d3c3",
    short:
      "A forest green rugby with ivory bars across the chest and on the collar. Cotton, cut with the room those shirts always had.",
    story:
      "A forest green rugby with ivory bars across the chest and on the collar. Cotton, cut with the room those shirts always had.",
    details: ["Cotton.", "Unisex fit, with room through the body.", "Made to order.", LABEL],
    views: view("the-riverside-rugby", 5),
  }),
  piece({
    slug: "the-womens-mariner-jean",
    name: "The Women's Mariner Jean",
    no: "018",
    audience: "women",
    sizes: JEAN,
    price: 175,
    color: "Washed Indigo",
    fit: "Waist 24 to 32. High waist, wide leg. If you are between sizes, take the larger waist.",
    material: "Cotton denim",
    ground: "#e9d8c5",
    short:
      "A washed indigo jean with a high waist and a wide leg. The wash is the soft blue of the pictures, not a bright one.",
    story:
      "A washed indigo jean with a high waist and a wide leg. The wash is the soft blue of the pictures, not a bright one.",
    details: ["Cotton denim.", "Women's high waist, wide leg.", "Made to order.", LABEL],
    views: view("the-womens-mariner-jean", 5),
  }),
  piece({
    slug: "the-boardwalk-shirt",
    name: "The Boardwalk Shirt",
    no: "019",
    audience: "men",
    sizes: TOPS,
    price: 135,
    color: "Terracotta / Ivory",
    fit: "XS to XXL. Camp collar, short sleeve. Take your usual size.",
    material: "Cotton",
    ground: "#ead9c6",
    short:
      "A terracotta shirt with a fine ivory stripe, a camp collar, and a short sleeve. Cut from the boardwalk photographs and left unmarked.",
    story:
      "A terracotta shirt with a fine ivory stripe, a camp collar, and a short sleeve. Cut from the boardwalk photographs and left unmarked.",
    details: ["Cotton.", "Men's camp collar.", "Made to order.", LABEL],
    views: view("the-boardwalk-shirt", 5),
  }),
  piece({
    slug: "the-womens-rosewood-skirt",
    name: "The Women's Rosewood Skirt",
    no: "020",
    audience: "women",
    sizes: WOMENS,
    price: 165,
    color: "Dusty Rose",
    fit: "XS to XL. Pleated from the waist, to the mid calf. Take your usual size.",
    material: "Cotton",
    ground: "#ebd7c7",
    short:
      "A dusty rose skirt, pleated from the waist and cut to the mid calf. The color is the faded pink of the later family pictures.",
    story:
      "A dusty rose skirt, pleated from the waist and cut to the mid calf. The color is the faded pink of the later family pictures.",
    details: ["Cotton.", "Women's fit, pleated, mid calf.", "Made to order.", LABEL],
    views: view("the-womens-rosewood-skirt", 5),
  }),
];

/** Four other collection pieces, same cut first. */
export function relatedCollection(product: Product): Product[] {
  const rest = COLLECTION.filter((item) => item.slug !== product.slug);
  const same = rest.filter((item) => item.audience === product.audience);
  const shared = rest.filter((item) => item.audience === "unisex" && item.audience !== product.audience);
  const other = rest.filter((item) => item.audience !== product.audience && item.audience !== "unisex");
  return [...same, ...shared, ...other].slice(0, 4);
}
