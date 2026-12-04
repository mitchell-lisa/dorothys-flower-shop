import { SITE } from "./site";

/** Where Stripe should send the shopper back. Uses this request's host, not a client-supplied Origin. */
export function checkoutOrigin(requestUrl: string): string {
  try {
    const origin = new URL(requestUrl).origin;
    if (origin && origin !== "null") return origin;
  } catch {
    /* fall through to the public site */
  }
  return SITE;
}
