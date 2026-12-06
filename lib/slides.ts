import manifest from "@/data/slides.json";
import {
  categorySlug,
  dateSpan,
  eventSlug,
  yearSpan,
  type Slide,
} from "@/lib/slide-media";

/**
 * Server-side index of the family slides. Do not import this from a client
 * component — it pulls in the whole manifest. Pass the slides a view needs
 * down as props instead.
 */

const CATEGORY_ORDER = [
  "Family & Home",
  "Weddings & Celebrations",
  "Flowers & Arrangements",
  "Places",
  "Sports",
  "Parades & Events",
  "Holidays",
] as const;

export type CategoryInfo = {
  name: string;
  slug: string;
  count: number;
  cover: Slide;
  span: string;
};

export type EventInfo = {
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  count: number;
  cover: Slide;
  span: string;
};

const slides = manifest.slides as Slide[];

function coverFor(list: Slide[]): Slide {
  return list.find((s) => s.bestOf) ?? list[0];
}

function buildCategories(): CategoryInfo[] {
  return CATEGORY_ORDER.map((name) => {
    const list = slides.filter((s) => s.category === name);
    if (list.length === 0) {
      throw new Error(`Category has no slides: ${name}`);
    }
    return {
      name,
      slug: categorySlug(name),
      count: list.length,
      cover: coverFor(list),
      span: yearSpan(list),
    };
  });
}

function buildEvents(): EventInfo[] {
  const seen = new Set<string>();
  const events: EventInfo[] = [];
  for (const slide of slides) {
    const slug = eventSlug(slide.event);
    const cat = categorySlug(slide.category);
    const key = `${cat}/${slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const list = slides.filter((s) => s.category === slide.category && eventSlug(s.event) === slug);
    events.push({
      name: slide.event,
      slug,
      category: slide.category,
      categorySlug: cat,
      count: list.length,
      cover: coverFor(list),
      span: dateSpan(list),
    });
  }
  return events;
}

const categories = buildCategories();
const events = buildEvents();

const categorySlugs = new Set(categories.map((c) => c.slug));
if (categorySlugs.size !== categories.length) {
  throw new Error("Duplicate category slug in the slide archive");
}
const eventKeys = new Set(events.map((e) => `${e.categorySlug}/${e.slug}`));
if (eventKeys.size !== events.length) {
  throw new Error("Duplicate event slug in the slide archive");
}

export const SLIDE_COUNT = slides.length;

export function allCategories(): CategoryInfo[] {
  return categories;
}

export function allEvents(): EventInfo[] {
  return events;
}

export function bestSelection(): Slide[] {
  return slides.filter((s) => s.bestOf && !s.shopFind);
}

export function shopFinds(): Slide[] {
  return slides.filter((s) => s.shopFind);
}

export function categoryBySlug(slug: string): CategoryInfo | undefined {
  return categories.find((c) => c.slug === slug);
}

export function eventsIn(category: string): EventInfo[] {
  return events.filter((e) => e.categorySlug === category);
}

export function slidesInCategory(category: string): Slide[] {
  const info = categoryBySlug(category);
  if (!info) return [];
  return slides.filter((s) => s.category === info.name);
}

export function eventBySlug(
  category: string,
  event: string,
): { info: EventInfo; slides: Slide[] } | undefined {
  const info = events.find((e) => e.categorySlug === category && e.slug === event);
  if (!info) return undefined;
  return {
    info,
    slides: slides.filter((s) => s.category === info.category && eventSlug(s.event) === info.slug),
  };
}

export function neighborEvents(
  category: string,
  event: string,
): { prev?: EventInfo; next?: EventInfo } {
  const list = eventsIn(category);
  const index = list.findIndex((e) => e.slug === event);
  if (index < 0) return {};
  return {
    prev: index > 0 ? list[index - 1] : undefined,
    next: index < list.length - 1 ? list[index + 1] : undefined,
  };
}

/** A strong frame for Open Graph: the delivery van, if it is still in the set. */
export function archiveShareSlide(): Slide {
  const shop = shopFinds();
  return (
    shop.find((s) => /delivery van/i.test(s.title)) ??
    shop[0] ??
    bestSelection()[0] ??
    slides[0]
  );
}
