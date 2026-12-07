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

/** What the archive page is allowed to show. No caption, category, or event. */
export type Frame = {
  id: string;
  /** "June 1968", or null when the mount was never dated. */
  date: string | null;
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
