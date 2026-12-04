/**
 * Public site constants. Secrets never live here.
 * Override the URL and inbox with environment variables at deploy time.
 */

const rawSite = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dorothysflower.shop";

export const SITE = rawSite.replace(/\/$/, "");

/** Placeholder until NEXT_PUBLIC_CONTACT_EMAIL is set to the inbox Mitchell reads. */
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@dorothysflower.shop";
