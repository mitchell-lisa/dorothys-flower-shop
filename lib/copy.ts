/** Shopper-facing checkout lines. Never include env var names or provider errors. */

export const SHOP_CLOSED_MESSAGE =
  "The shop opens soon. Leave your email for first access.";

export const CHECKOUT_UNAVAILABLE_MESSAGE =
  "Checkout is not available right now. Please try again in a little while.";

export const CHECKOUT_EMPTY_MESSAGE = "Your cart is empty.";

export const CHECKOUT_BAD_REQUEST_MESSAGE = "We could not read that request.";

const LEAK = /stripe|secret|environment variable|api[_ ]?key|\bsk_(live|test)_/i;

/** Last line of defense so a provider string never reaches the cart. */
export function safeShopperMessage(message: unknown, fallback = CHECKOUT_UNAVAILABLE_MESSAGE): string {
  if (typeof message !== "string" || !message.trim()) return fallback;
  if (LEAK.test(message)) return fallback;
  return message;
}
