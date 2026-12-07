import featuredIds from "@/data/featured.json";
import manifest from "@/data/slides.json";
import { fullUrl, thumbUrl } from "@/lib/slide-media";

/** A tile the archive is allowed to render. No date, caption, or place. */
export type ArchiveTile = {
  id: string;
  thumb: string;
  full: string;
};

type RawSlide = {
  id: string;
  date: string | null;
  file: string;
};

const slides = (manifest as { slides: RawSlide[] }).slides;

function tileOf(slide: RawSlide): ArchiveTile {
  return {
    id: slide.id,
    thumb: thumbUrl(slide.file),
    full: fullUrl(slide.file),
  };
}

/** Featured order from the slide archive, then the rest. The shop documents live on the story page. */
export function archiveTiles(): ArchiveTile[] {
  const byId = new Map(slides.map((slide) => [slide.id, slide]));
  const featured: RawSlide[] = [];
  for (const id of featuredIds as string[]) {
    const slide = byId.get(id);
    if (slide) featured.push(slide);
  }
  const seen = new Set(featured.map((slide) => slide.id));
  const dated: RawSlide[] = [];
  const open: RawSlide[] = [];
  for (const slide of slides) {
    if (seen.has(slide.id)) continue;
    if (slide.date) dated.push(slide);
    else open.push(slide);
  }
  return [...featured, ...dated, ...open].map(tileOf);
}
