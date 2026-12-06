/** A slide, trimmed from the family manifest. Safe to import from client components. */

export type Slide = {
  id: string;
  title: string;
  /** YYYY-MM, or null when the mount was never dated. */
  date: string | null;
  dateLabel: string;
  category: string;
  event: string;
  caption: string;
  bestOf: boolean;
  shopFind: boolean;
  /** Filename shared by the 1600px full frame and the 480px thumb. */
  file: string;
  w: number;
  h: number;
};

export const SLIDE_BASE =
  "https://vl5nrumgart783fg.public.blob.vercel-storage.com/archive";

export function thumbUrl(file: string): string {
  return `${SLIDE_BASE}/thumb/${file}`;
}

export function fullUrl(file: string): string {
  return `${SLIDE_BASE}/full/${file}`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Event pages live under /archive/[category]/[event]. "year" is the by-year route. */
export function eventSlug(name: string): string {
  const slug = slugify(name);
  return slug === "year" ? "year-roll" : slug;
}

export function categorySlug(name: string): string {
  return slugify(name);
}

export function countLabel(n: number): string {
  return `${n} ${n === 1 ? "slide" : "slides"}`;
}

export function yearOf(slide: Slide): string {
  return slide.date ? slide.date.slice(0, 4) : "undated";
}

export function yearSpan(slides: Slide[]): string {
  const years = slides
    .map((s) => (s.date ? s.date.slice(0, 4) : null))
    .filter((y): y is string => y !== null);
  if (years.length === 0) return "Undated";
  let min = years[0];
  let max = years[0];
  for (const y of years) {
    if (y < min) min = y;
    if (y > max) max = y;
  }
  return min === max ? min : `${min}–${max}`;
}

/** One label when the roll shares a month, otherwise the year span. */
export function dateSpan(slides: Slide[]): string {
  const labels = new Set(slides.map((s) => s.dateLabel));
  if (labels.size === 1) return slides[0]?.dateLabel ?? "Undated";
  return yearSpan(slides);
}

export type YearGroup = { key: string; label: string; slides: Slide[] };

export function groupByYear(slides: Slide[]): YearGroup[] {
  const order: string[] = [];
  const map = new Map<string, Slide[]>();
  for (const slide of slides) {
    const key = yearOf(slide);
    const list = map.get(key);
    if (list) list.push(slide);
    else {
      map.set(key, [slide]);
      order.push(key);
    }
  }
  order.sort((a, b) => {
    if (a === "undated") return 1;
    if (b === "undated") return -1;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  return order.map((key) => ({
    key,
    label: key === "undated" ? "Undated" : key,
    slides: map.get(key) ?? [],
  }));
}
