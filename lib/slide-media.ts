/** Blob paths shared with the family slide archive. Safe to import from client components. */

export const SLIDE_BASE =
  "https://vl5nrumgart783fg.public.blob.vercel-storage.com/archive";

export function thumbUrl(file: string): string {
  return `${SLIDE_BASE}/thumb/${file}`;
}

export function fullUrl(file: string): string {
  return `${SLIDE_BASE}/full/${file}`;
}
