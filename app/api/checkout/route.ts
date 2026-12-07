import { NextResponse } from "next/server";
import { checkoutOrigin } from "@/lib/checkout";
import {
  CHECKOUT_BAD_REQUEST_MESSAGE,
  CHECKOUT_EMPTY_MESSAGE,
  CHECKOUT_UNAVAILABLE_MESSAGE,
  SHOP_CLOSED_MESSAGE,
} from "@/lib/copy";
import { metadataForLines } from "@/lib/fulfillment";
import { bySlug, SHIPPING_FLAT, FREE_SHIPPING_OVER } from "@/lib/products";

export const runtime = "nodejs";

/**
 * Stripe Checkout.
 *
 * Prices, SKUs and supplier metadata come from lib/products.ts.
 * STRIPE_SECRET_KEY is read from the environment. Until it is set, shoppers
 * see the shop-closed line and never an internal error.
 */
export async function POST(req: Request) {
  try {
    return await createCheckout(req);
  } catch {
    console.error(JSON.stringify({ event: "checkout_failed" }));
    return NextResponse.json({ error: CHECKOUT_UNAVAILABLE_MESSAGE, code: "unavailable" }, { status: 500 });
  }
}

async function createCheckout(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY?.trim();

  let lines: { slug: string; qty: number; color?: string; size?: string }[] = [];
  try {
    const body = await req.json();
    lines = Array.isArray(body?.lines) ? body.lines : [];
  } catch {
    return NextResponse.json({ error: CHECKOUT_BAD_REQUEST_MESSAGE, code: "bad_request" }, { status: 400 });
  }

  const items = lines.flatMap((line) => {
    const product = bySlug(String(line.slug));
    if (!product || product.purchasable === false) return [];
    return [{
      product,
      qty: Math.max(1, Math.min(10, Number(line.qty) || 1)),
      color: typeof line.color === "string" ? line.color : undefined,
      size: typeof line.size === "string" ? line.size : undefined,
    }];
  });

  if (!items.length) {
    return NextResponse.json({ error: CHECKOUT_EMPTY_MESSAGE, code: "empty" }, { status: 400 });
  }

  if (!key) {
    return NextResponse.json({ error: SHOP_CLOSED_MESSAGE, code: "closed" }, { status: 503 });
  }

  const origin = checkoutOrigin(req.url);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;
  const meta = metadataForLines(items.map((item) => ({
    slug: item.product.slug,
    qty: item.qty,
    color: item.color,
    size: item.size,
  })));

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${origin}/success?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${origin}/shop`);
  form.set("billing_address_collection", "auto");
  form.set("phone_number_collection[enabled]", "true");
  form.append("shipping_address_collection[allowed_countries][0]", "US");
  form.append("shipping_address_collection[allowed_countries][1]", "CA");

  Object.entries(meta).forEach(([name, value]) => form.set(`metadata[${name}]`, value));

  items.forEach((item, index) => {
    const fulfillment = item.product.fulfillment;
    form.set(`line_items[${index}][quantity]`, String(item.qty));
    form.set(`line_items[${index}][price_data][currency]`, "usd");
    form.set(`line_items[${index}][price_data][unit_amount]`, String(item.product.price * 100));
    form.set(`line_items[${index}][price_data][product_data][name]`, item.product.name);
    form.set(
      `line_items[${index}][price_data][product_data][description]`,
      [item.size, item.product.color].filter(Boolean).join(", "),
    );
    form.set(
      `line_items[${index}][price_data][product_data][images][0]`,
      `${origin}${item.product.images.front}`,
    );
    form.set(`line_items[${index}][price_data][product_data][metadata][sku]`, fulfillment.sku);
    form.set(`line_items[${index}][price_data][product_data][metadata][slug]`, item.product.slug);
    form.set(`line_items[${index}][price_data][product_data][metadata][fulfillment_provider]`, fulfillment.provider);
    form.set(`line_items[${index}][price_data][product_data][metadata][blank_model]`, fulfillment.blankModel);
    form.set(`line_items[${index}][price_data][product_data][metadata][colorway]`, item.color ?? fulfillment.colorway);
    if (fulfillment.printfulProductId) {
      form.set(`line_items[${index}][price_data][product_data][metadata][printful_product_id]`, fulfillment.printfulProductId);
    }
  });

  form.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
  form.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(shipping * 100));
  form.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
  form.set(
    "shipping_options[0][shipping_rate_data][display_name]",
    shipping === 0 ? "Free shipping" : "Standard shipping",
  );
  form.set("shipping_options[0][shipping_rate_data][metadata][rule]", shipping === 0 ? "free_over_100" : "flat_6");

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(JSON.stringify({
      event: "checkout_failed",
      status: res.status,
      type: data?.error?.type ?? "unknown",
      code: data?.error?.code ?? "unknown",
    }));
    return NextResponse.json({ error: CHECKOUT_UNAVAILABLE_MESSAGE, code: "unavailable" }, { status: 502 });
  }
  return NextResponse.json({ url: data.url });
}
