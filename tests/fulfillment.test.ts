import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { SHOP_CLOSED_MESSAGE } from "../lib/copy.ts";
import {
  apliiqAuthorization,
  apliiqBody,
  claimEvent,
  completeEvent,
  releaseEvent,
  fulfillPaidSession,
  handlePrintfulWebhook,
  handleStripeWebhook,
  itemsFromMetadata,
  metadataForLines,
  orderReceivedEmail,
  parseShipmentEvent,
  parseSyncVariant,
  printfulBodies,
  resetIdempotencyForTests,
  shipToFromSession,
  splitByProvider,
  trackingEmail,
  verifyPrintfulSignature,
  verifyStripeSignature,
  type SessionLike,
} from "../lib/fulfillment.ts";
import { APPAREL } from "../lib/apparel.ts";
import { PRODUCTS } from "../lib/products.ts";

const env: Record<string, string | undefined> = {
  PRINTFUL_VARIANT_THE_MARINE: "sync:1001",
  APLIIQ_VARIANT_WATER_YOUR_FLOWERS: "APQ-TESTSKU",
};

const session: SessionLike = {
  id: "cs_test_session",
  payment_status: "paid",
  customer_details: { email: "ada@example.com", name: "Ada Byron", phone: "8565550100" },
  shipping_details: {
    name: "Ada Byron",
    address: {
      line1: "55 North Main Street",
      city: "Glassboro",
      state: "NJ",
      postal_code: "08028",
      country: "US",
    },
  },
  metadata: metadataForLines([
    { slug: "the-marine", qty: 1 },
    { slug: "water-your-flowers", qty: 2 },
  ]),
};

test("catalog lists eleven hats, the family archive collection, and keeps the old apparel data off the shop", () => {
  const hats = PRODUCTS.filter((product) => product.kind !== "apparel");
  const collection = PRODUCTS.filter((product) => product.kind === "apparel");
  assert.equal(hats.length, 11);
  assert.equal(collection.length, 50);
  assert.equal(APPAREL.length, 9);
  for (const product of collection) {
    assert.equal(product.fulfillment.provider, "manual");
    assert.equal(product.fulfillment.printfulProductId, undefined);
    assert.equal(product.sizes && product.sizes.length > 0, true);
    assert.ok(product.views && product.views.length >= 2 && product.views.length <= 3);
    assert.equal(product.views?.[0].endsWith("-front.webp"), true);
    assert.equal(product.views?.[1].endsWith("-back.webp"), true);
    assert.equal(product.images.angle.endsWith("-back.webp"), true);
    assert.equal(product.views.some((src) => src.includes("detail")), false);
    const copy = [product.short, product.story, product.fit, ...product.details].join(" ");
    assert.equal(copy.includes("\u2014") || copy.includes("\u2013"), false);
  }
  const blazer = collection.find((product) => product.slug === "the-sunday-blazer");
  assert.equal(blazer?.name, "The Sunday Blazer");
  assert.equal(blazer?.price, 395);
  assert.equal(blazer?.no, "029");
  assert.equal(collection.find((product) => product.slug === "the-yacht-club-swim-short")?.price, 105);
  assert.equal(collection.find((product) => product.slug === "the-womens-evening-dress")?.name, "The Women's Evening Dress");
  const daphne = collection.find((product) => product.slug === "the-womens-daphne-dress");
  assert.equal(daphne?.name, "The Women's Daphne Dress");
  assert.equal(daphne?.price, 345);
  assert.equal(daphne?.no, "047");
  assert.equal(daphne?.audience, "women");
  assert.equal(collection.find((product) => product.no === "042")?.price, 185);
  assert.equal(collection.find((product) => product.no === "050")?.name, "The Women's Marigold Jacket");
  assert.equal(collection.some((product) => product.slug.includes("alt")), false);
  const jacket = collection.find((product) => product.slug === "the-waxed-field-jacket");
  assert.ok(jacket);
  const grouped = splitByProvider(itemsFromMetadata(metadataForLines([{ slug: jacket.slug, qty: 1, size: "M" }]), {}));
  assert.equal(grouped.printful.length, 0);
  assert.equal(grouped.apliiq.length, 0);
  assert.equal(grouped.manual.length, 1);
  assert.equal(grouped.manual[0].provider, "manual");
  assert.equal(metadataForLines([{ slug: jacket.slug, qty: 1, size: "L" }]).item_0_size, "L");
  for (const product of [...PRODUCTS, ...APPAREL]) {
    assert.ok(product.fulfillment.provider);
    assert.ok(product.fulfillment.variantEnv);
    assert.ok(product.fulfillment.sku);
  }
  const ticket = APPAREL.find((product) => product.slug === "delivery-ticket-tee");
  assert.equal(ticket?.price, 52);
  assert.equal(ticket?.fulfillment.printfulProductId, "586");
  assert.equal(APPAREL.find((product) => product.slug === "shop-chore-coat")?.purchasable, false);
  assert.equal(APPAREL.find((product) => product.slug === "shop-rugby")?.purchasable, false);
  assert.equal(APPAREL.find((product) => product.slug === "carnation-bandana")?.purchasable, false);
  assert.equal(PRODUCTS.find((product) => product.slug === "water-your-flowers")?.fulfillment.provider, "apliiq");
});

test("metadata round trip maps slugs back to supplier items", () => {
  const items = itemsFromMetadata(session.metadata, env);
  assert.equal(items.length, 2);
  assert.equal(items[0].sku, "DFS-HAT-01");
  assert.equal(items[0].variantId, "sync:1001");
  assert.equal(parseSyncVariant(items[0].variantId), 1001);
  assert.equal(items[1].provider, "apliiq");
  assert.equal(items[1].qty, 2);
  const groups = splitByProvider(items);
  assert.equal(groups.printful.length, 1);
  assert.equal(groups.apliiq.length, 1);
});

test("printful bodies carry the session id and the sync variant", () => {
  const to = shipToFromSession(session);
  assert.ok(to);
  const items = itemsFromMetadata(session.metadata, env).filter((item) => item.provider === "printful");
  const bodies = printfulBodies("cs_test_session", to, items);
  assert.equal(bodies.v2.external_id, "cs_test_session");
  assert.equal(bodies.v2.order_items[0].source, "sync");
  assert.equal(bodies.v2.order_items[0].sync_variant_id, 1001);
  assert.equal(bodies.v1.items[0].sync_variant_id, 1001);
  assert.equal(bodies.v2.recipient.country_code, "US");
  assert.equal(bodies.v2.recipient.state_name, "New Jersey");
});

test("apliiq authorization does not leak the secret", () => {
  const to = shipToFromSession(session);
  assert.ok(to);
  const items = itemsFromMetadata(session.metadata, env).filter((item) => item.provider === "apliiq");
  const body = JSON.stringify(apliiqBody("cs_test_session", to, items));
  const header = apliiqAuthorization("app-id", "super-secret", body, 1700000000, "nonce");
  assert.match(header, /^x-apliiq-auth 1700000000:/);
  assert.match(header, /:app-id:nonce$/);
  assert.equal(header.includes("super-secret"), false);
  const again = apliiqAuthorization("app-id", "super-secret", body, 1700000000, "nonce");
  assert.equal(header, again);
  const changed = apliiqAuthorization("app-id", "super-secret", body + " ", 1700000000, "nonce");
  assert.notEqual(header, changed);
});

test("stripe and printful signatures accept the right secret only", () => {
  const payload = '{"id":"evt_1"}';
  const secret = "whsec_test";
  const stamp = 1_700_000_000;
  const hex = createHmac("sha256", secret).update(`${stamp}.${payload}`).digest("hex");
  assert.equal(verifyStripeSignature(payload, `t=${stamp},v1=${hex}`, secret, stamp), true);
  assert.equal(verifyStripeSignature(payload, `t=${stamp},v1=${hex}`, "other", stamp), false);
  assert.equal(verifyStripeSignature(payload, `t=${stamp - 10_000},v1=${hex}`, secret, stamp), false);
  const printful = createHmac("sha256", secret).update(payload).digest("hex");
  assert.equal(verifyPrintfulSignature(payload, printful, secret), true);
  assert.equal(verifyPrintfulSignature(payload, "sha256=" + printful, secret), true);
  assert.equal(verifyPrintfulSignature(payload, "nope", secret), false);
});

test("package_shipped and shipment_sent both become a tracking note", () => {
  const notice = parseShipmentEvent({
    type: "package_shipped",
    data: {
      shipment: { carrier: "USPS", tracking_number: "9400", tracking_url: "https://track.example/9400" },
      order: { external_id: "cs_test_session", recipient: { email: "ada@example.com", name: "Ada Byron" } },
    },
  });
  assert.ok(notice);
  assert.equal(notice.tracking, "9400");
  const letter = trackingEmail(notice);
  assert.equal(letter.subject, "Your hat is on its way");
  assert.match(letter.text, /9400/);
  assert.equal(letter.text.includes("\u2014"), false);
  assert.equal(parseShipmentEvent({ type: "order_failed" }), null);
  const sent = parseShipmentEvent({
    type: "shipment_sent",
    data: { tracking_number: "1Z", email: "ada@example.com", carrier: "UPS" },
  });
  assert.equal(sent?.carrier, "UPS");
});

test("a paid session with no supplier keys is a dry run and does not call the network", async () => {
  resetIdempotencyForTests();
  let called = false;
  const report = await fulfillPaidSession(session, {
    env: { ...env, PRINTFUL_VARIANT_THE_MARINE: "sync:1001", APLIIQ_VARIANT_WATER_YOUR_FLOWERS: "APQ-TESTSKU" },
    fetchImpl: (async () => {
      called = true;
      throw new Error("network should stay quiet");
    }) as typeof fetch,
  });
  assert.equal(called, false);
  assert.equal(report.mode, "dry_run");
  assert.equal(report.printful?.reason, "missing_api_key");
  assert.equal(report.apliiq?.reason, "missing_api_key");
  assert.equal(report.email, "logged");
  const letter = orderReceivedEmail(shipToFromSession(session)!, report.items);
  assert.match(letter.text, /made to order/i);
});

test("stripe webhook rejects a bad signature and dry-runs when the secret is absent", async () => {
  resetIdempotencyForTests();
  const held = await handleStripeWebhook("{}", null, {});
  assert.equal(held.status, 200);
  assert.equal(held.body.mode, "dry_run");

  const payload = JSON.stringify({
    id: "evt_paid",
    type: "checkout.session.completed",
    data: { object: session },
  });
  const bad = await handleStripeWebhook(payload, "t=1,v1=deadbeef", { STRIPE_WEBHOOK_SECRET: "whsec_test" });
  assert.equal(bad.status, 400);

  const stamp = Math.floor(Date.now() / 1000);
  const hex = createHmac("sha256", "whsec_test").update(`${stamp}.${payload}`).digest("hex");
  const ok = await handleStripeWebhook(payload, `t=${stamp},v1=${hex}`, {
    STRIPE_WEBHOOK_SECRET: "whsec_test",
    ...env,
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.mode, "dry_run");
});

test("printful webhook sends tracking mail only after a valid signature", async () => {
  resetIdempotencyForTests();
  const raw = JSON.stringify({
    type: "package_shipped",
    data: {
      shipment: { carrier: "USPS", tracking_number: "940011", tracking_url: "https://track.example/940011" },
      order: { external_id: "cs_test_session", recipient: { email: "ada@example.com", name: "Ada Byron" } },
    },
  });
  const locked = await handlePrintfulWebhook(raw, null, {});
  assert.equal(locked.body.mode, "dry_run");

  const secret = "pf_secret";
  const signature = createHmac("sha256", secret).update(raw).digest("hex");
  const seen: string[] = [];
  const result = await handlePrintfulWebhook(raw, signature, {
    PRINTFUL_WEBHOOK_SECRET: secret,
    RESEND_API_KEY: "re_test",
    RESEND_FROM: "Dorothy's Flower Shop <orders@dorothysflower.shop>",
  }, (async (url: string | URL) => {
    seen.push(String(url));
    return new Response(JSON.stringify({ id: "email_1" }), { status: 200 });
  }) as typeof fetch);
  assert.equal(result.status, 200);
  assert.equal(result.body.email, "sent");
  assert.equal(seen[0], "https://api.resend.com/emails");
});

test("a lease is not the same thing as a finished event", async () => {
  resetIdempotencyForTests();
  assert.equal(await claimEvent("evt_once", {}, fetch), "new");
  assert.equal(await claimEvent("evt_once", {}, fetch), "in_progress");
  await releaseEvent("evt_once", {}, fetch);
  assert.equal(await claimEvent("evt_once", {}, fetch), "new");
  await completeEvent("evt_once", {}, fetch);
  assert.equal(await claimEvent("evt_once", {}, fetch), "duplicate");
});

test("redis keeps a short lease until the work is finished", async () => {
  resetIdempotencyForTests();
  const store = new Map<string, string>();
  const calls: string[] = [];
  const fetchImpl = (async (input: string | URL) => {
    const url = String(input);
    calls.push(url);
    const json = (result: string | number | null) => new Response(JSON.stringify({ result }), { status: 200 });
    if (url.includes("/get/")) {
      const key = decodeURIComponent(url.split("/get/")[1]);
      return json(store.get(key) ?? null);
    }
    if (url.includes("/set/")) {
      const key = decodeURIComponent(url.split("/set/")[1].split("/")[0]);
      const params = new URLSearchParams(url.split("?")[1] || "");
      if (params.has("NX") && store.has(key)) return json(null);
      store.set(key, "1");
      return json("OK");
    }
    if (url.includes("/del/")) {
      const key = decodeURIComponent(url.split("/del/")[1]);
      store.delete(key);
      return json(1);
    }
    throw new Error(url);
  }) as typeof fetch;
  const redisEnv = { UPSTASH_REDIS_REST_URL: "https://redis.example", UPSTASH_REDIS_REST_TOKEN: "tok" };
  assert.equal(await claimEvent("evt_r", redisEnv, fetchImpl), "new");
  assert.equal(calls.some((url) => url.includes("EX=600")), true);
  assert.equal(calls.some((url) => url.includes("EX=2592000")), false);
  assert.equal(await claimEvent("evt_r", redisEnv, fetchImpl), "in_progress");
  await completeEvent("evt_r", redisEnv, fetchImpl);
  assert.equal([...store.keys()].some((key) => key.includes("done")), true);
  assert.equal([...store.keys()].some((key) => key.includes("lease")), false);
  assert.equal(await claimEvent("evt_r", redisEnv, fetchImpl), "duplicate");
});

test("a failed printful confirmation is a hold, not a successful submission", async () => {
  resetIdempotencyForTests();
  const sent: string[] = [];
  const fetchImpl = (async (input: string | URL) => {
    const url = String(input);
    sent.push(url);
    if (url.endsWith("/v2/orders")) return new Response(JSON.stringify({ data: { id: 55 } }), { status: 200 });
    if (url.includes("/confirmation")) return new Response("no", { status: 422 });
    if (url.includes("api.resend.com")) return new Response(JSON.stringify({ id: "email_ops" }), { status: 200 });
    return new Response("no", { status: 500 });
  }) as typeof fetch;
  const onlyMarine: SessionLike = {
    ...session,
    id: "cs_test_confirm",
    metadata: metadataForLines([{ slug: "the-marine", qty: 1 }]),
  };
  const report = await fulfillPaidSession(onlyMarine, {
    env: {
      PRINTFUL_API_KEY: "pk_test",
      PRINTFUL_CONFIRM_ORDERS: "true",
      PRINTFUL_VARIANT_THE_MARINE: "sync:1001",
      RESEND_API_KEY: "re_test",
      OPS_EMAIL: "ops@example.com",
    },
    fetchImpl,
  });
  assert.equal(report.printful?.mode, "rejected");
  assert.equal(report.printful?.reason, "confirm_failed");
  assert.equal(report.printful?.confirmed, false);
  assert.equal(report.printful?.transient, false);
  assert.notEqual(report.mode, "submitted");
  assert.equal(report.alerts.some((alert) => alert.includes("confirm_failed")), true);
  assert.equal(sent.some((url) => url.includes("api.resend.com")), true);
});

test("a failed tracking email releases the claim so the next delivery can send it", async () => {
  resetIdempotencyForTests();
  const raw = JSON.stringify({
    type: "package_shipped",
    data: {
      shipment: { carrier: "USPS", tracking_number: "940099", tracking_url: "https://track.example/940099" },
      order: { external_id: "cs_test_session", recipient: { email: "ada@example.com", name: "Ada Byron" } },
    },
  });
  const secret = "pf_secret";
  const signature = createHmac("sha256", secret).update(raw).digest("hex");
  const env = { PRINTFUL_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" };
  const failed = await handlePrintfulWebhook(raw, signature, env, (async () => new Response("no", { status: 503 })) as typeof fetch);
  assert.equal(failed.status, 500);
  assert.equal(failed.body.email, "failed");
  const sent = await handlePrintfulWebhook(
    raw,
    signature,
    env,
    (async () => new Response(JSON.stringify({ id: "email_2" }), { status: 200 })) as typeof fetch,
  );
  assert.equal(sent.status, 200);
  assert.equal(sent.body.email, "sent");
  const again = await handlePrintfulWebhook(
    raw,
    signature,
    env,
    (async () => new Response(JSON.stringify({ id: "email_3" }), { status: 200 })) as typeof fetch,
  );
  assert.equal(again.status, 200);
  assert.equal(again.body.duplicate, true);
});

test("a thrown tracking send also releases the claim", async () => {
  resetIdempotencyForTests();
  const raw = JSON.stringify({
    type: "shipment_sent",
    data: {
      tracking_number: "1Z999",
      carrier: "UPS",
      email: "ada@example.com",
      external_id: "cs_throw",
    },
  });
  const secret = "pf_secret";
  const signature = createHmac("sha256", secret).update(raw).digest("hex");
  const env = { PRINTFUL_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" };
  const thrown = await handlePrintfulWebhook(raw, signature, env, (async () => {
    throw new Error("network down");
  }) as typeof fetch);
  assert.equal(thrown.status, 500);
  const sent = await handlePrintfulWebhook(
    raw,
    signature,
    env,
    (async () => new Response(JSON.stringify({ id: "email_4" }), { status: 200 })) as typeof fetch,
  );
  assert.equal(sent.body.email, "sent");
});

test("shopper copy has no provider leaks or dash characters", () => {
  assert.equal(SHOP_CLOSED_MESSAGE, "The shop opens soon. Leave your email for first access.");
  assert.equal(/stripe|secret|env/i.test(SHOP_CLOSED_MESSAGE), false);
  const roots = ["app", "components", "lib"];
  const files: string[] = [];
  function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(ts|tsx|css|md)$/.test(name)) files.push(path);
    }
  }
  for (const root of roots) walk(root);
  files.push("README.md");
  const em = String.fromCodePoint(0x2014);
  const en = String.fromCodePoint(0x2013);
  const banned = [em, en, "&" + "mdash;", "&" + "ndash;", "colour", "colours", "centred", "modernised", "neighbour"];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const token of banned) {
      assert.equal(text.includes(token), false, `${file} contains ${JSON.stringify(token)}`);
    }
  }
  const shipping = readFileSync("app/shipping/page.tsx", "utf8");
  for (const name of ["The Marine", "Drive Through", "Retro Green", "RI", "Working Mans", "Water Your Flowers", "Closing Time", "Thornhill", "Wine", "Evergreen", "Tobacco"]) {
    assert.equal(shipping.includes(name), true, name);
  }
  assert.equal(shipping.includes("Camo"), false);
});
