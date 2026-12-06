import manifest from "@/data/slides.json";
import type { Frame, Slide } from "@/lib/slide-media";

/**
 * Server-side index of the family slides. Do not import this from a client
 * component — it pulls in the whole manifest. The page receives frames only:
 * id, date, file, size. Captions, categories, and events stay in the file.
 */

const slides = manifest.slides as Slide[];

/** The mount's own date, e.g. "Mar 1976". Null when the slide was never dated. */
function frameOf(slide: Slide): Frame {
  return {
    id: slide.id,
    date: slide.date ? slide.dateLabel : null,
    file: slide.file,
    w: slide.w,
    h: slide.h,
  };
}

const FEATURED_IDS = ["b11-26", "b12-76", "b6-12", "b14-21", "b12-201"] as const;

/** Van first, then the four shop slides Mitchell asked to put on the front. */
export function featuredSlides(): Frame[] {
  return FEATURED_IDS.map((id) => {
    const slide = slides.find((item) => item.id === id);
    if (!slide) throw new Error(`Missing featured slide ${id}`);
    return frameOf(slide);
  });
}

/** Dated mounts in order, then the ones that were never dated. */
export function theRoll(): Frame[] {
  const dated: { frame: Frame; key: string; index: number }[] = [];
  const undated: Frame[] = [];
  slides.forEach((slide, index) => {
    const frame = frameOf(slide);
    if (slide.date) dated.push({ frame, key: slide.date, index });
    else undated.push(frame);
  });
  dated.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.index - b.index));
  return [...dated.map((item) => item.frame), ...undated];
}

export const SLIDE_COUNT = slides.length;

export function archiveShareSlide(): Frame {
  return theRoll()[0];
}
