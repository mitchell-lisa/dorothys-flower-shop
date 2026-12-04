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

test("catalog keeps eleven hats and a supplier record on each", () => {
  assert.equal(PRODUCTS.length, 11);
  const providers = new Set(PRODUCTS.map((product) => product.fulfillment.provider));
  assert.deepEqual([...providers].sort(), ["apliiq", "printful"]);
  assert.equal(PRODUCTS.find((product) => product.slug === "water-your-flowers")?.fulfillment.provider, "apliiq");
  assert.equal(PRODUCTS.filter((product) => product.fulfillment.provider === "printful").length, 10);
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

test("idempotency claim is stable without redis", async () => {
  resetIdempotencyForTests();
  assert.equal(await claimEvent("evt_once", {}, fetch), "new");
  assert.equal(await claimEvent("evt_once", {}, fetch), "duplicate");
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
  const banned = ["\u2014", "\u2013", "&mdash;", "&ndash;", "colour", "colours", "centred", "modernised", "neighbour"];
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
