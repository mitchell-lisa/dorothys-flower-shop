/**
 * On-demand fulfillment.
 *
 * Stripe Checkout collects payment and a shipping address. The webhook maps
 * paid lines onto Printful (API v2, with a v1 fallback for sync variants) or
 * Apliiq. When a supplier key or variant id is missing, the order is held:
 * nothing is submitted, and the hold is logged. Printful drafts are confirmed
 * only when PRINTFUL_CONFIRM_ORDERS=true, so a key alone cannot charge the
 * supplier wallet.
 */

import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { bySlug, SHOP, type FulfillmentProvider } from "./products";

export type Env = Record<string, string | undefined>;

export type SupplierItem = {
  slug: string;
  name: string;
  sku: string;
  qty: number;
  provider: FulfillmentProvider;
  blankModel: string;
  colorway: string;
  unitPrice: number;
  variantId: string | null;
};

export type ShipTo = {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  stateName: string;
  postalCode: string;
  country: string;
  countryName: string;
};

export type SessionLike = {
  id?: string;
  payment_status?: string;
  customer_email?: string | null;
  customer_details?: { email?: string | null; name?: string | null; phone?: string | null } | null;
  shipping_details?: AddressBlock | null;
  shipping?: AddressBlock | null;
  collected_information?: { shipping_details?: AddressBlock | null } | null;
  metadata?: Record<string, string> | null;
};

type AddressBlock = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
};

export type SubmitResult = {
  provider: "printful" | "apliiq";
  mode: "dry_run" | "submitted" | "rejected";
  reason?: string;
  version?: "v2" | "v1";
  id?: string | number;
  confirmed?: boolean;
  confirmation?: "held" | "confirmed";
  transient?: boolean;
  status?: number;
};

export type FulfillmentReport = {
  mode: "dry_run" | "submitted" | "partial" | "skipped";
  items: SupplierItem[];
  printful: SubmitResult | null;
  apliiq: SubmitResult | null;
  email: "sent" | "logged" | "skipped" | "failed";
  alerts: string[];
};

export type ShipmentNotice = {
  type: string;
  email: string;
  name: string;
  tracking: string;
  url: string;
  carrier: string;
  externalId: string;
};

const US_STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const memoryLeases = new Set<string>();
const memoryDone = new Set<string>();

/** In-flight work. Long enough for a supplier call, short enough that a dead invocation can be retried. */
const LEASE_SECONDS = 600;
/** Completed work. Stripe and Printful retry for days, so the done mark has to outlast that. */
const DONE_SECONDS = 2_592_000;

export function resetIdempotencyForTests() {
  memoryLeases.clear();
  memoryDone.clear();
}

export function metadataForLines(lines: { slug: string; qty: number; color?: string; size?: string }[]): Record<string, string> {
  const meta: Record<string, string> = { item_count: String(lines.length), source: "dorothys-flower-shop" };
  lines.forEach((line, i) => {
    meta[`item_${i}`] = line.color ? `${line.slug}:${line.qty}:${line.color}` : `${line.slug}:${line.qty}`;
    if (line.size) meta[`item_${i}_size`] = line.size;
  });
  return meta;
}

export function readVariant(env: Env, name: string): string | null {
  const raw = env[name];
  if (!raw) return null;
  const value = raw.trim();
  if (!value || value === "unset" || value.startsWith("your-")) return null;
  return value;
}

/** Sync variant ids are numeric. `sync:123` and `123` both count. Catalog ids are refused: they need artwork we do not send. */
export function parseSyncVariant(raw: string | null): number | null {
  if (!raw) return null;
  const match = raw.trim().match(/^(?:sync:)?(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function itemsFromMetadata(meta: Record<string, string> | null | undefined, env: Env): SupplierItem[] {
  const count = Math.max(0, Math.min(40, Number(meta?.item_count ?? 0) || 0));
  const items: SupplierItem[] = [];
  for (let i = 0; i < count; i++) {
    const raw = meta?.[`item_${i}`];
    if (!raw) continue;
    const [slug, qtyRaw, ...colorParts] = raw.split(":");
    const product = bySlug(slug);
    if (!product || product.purchasable === false) continue;
    const qty = Math.max(1, Math.min(10, Number(qtyRaw) || 1));
    const colorName = colorParts.join(":");
    const colorway = product.colorways?.find((way) => way.name === colorName) ?? product.colorways?.[0];
    items.push({
      slug: product.slug,
      name: product.name,
      sku: product.fulfillment.sku,
      qty,
      provider: product.fulfillment.provider,
      blankModel: product.fulfillment.blankModel,
      colorway: colorway?.name ?? product.fulfillment.colorway,
      unitPrice: product.price,
      variantId: readVariant(env, colorway?.variantEnv ?? product.fulfillment.variantEnv),
    });
  }
  return items;
}

export function splitByProvider(items: SupplierItem[]) {
  return {
    printful: items.filter((item) => item.provider === "printful"),
    apliiq: items.filter((item) => item.provider === "apliiq"),
    manual: items.filter((item) => item.provider === "manual"),
  };
}

function splitName(name: string): { first: string; last: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first: "Friend", last: "of the shop" };
  if (parts.length === 1) return { first: parts[0], last: parts[0] };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

export function shipToFromSession(session: SessionLike): ShipTo | null {
  const block = session.shipping_details || session.shipping || session.collected_information?.shipping_details || null;
  const address = block?.address;
  const line1 = address?.line1?.trim() || "";
  const city = address?.city?.trim() || "";
  const postalCode = address?.postal_code?.trim() || "";
  const country = (address?.country || "").trim().toUpperCase();
  const email = (session.customer_details?.email || session.customer_email || "").trim();
  const name = (block?.name || session.customer_details?.name || "").trim();
  if (!line1 || !city || !postalCode || !country || !email || !name) return null;
  const state = (address?.state || "").trim().toUpperCase();
  const { first, last } = splitName(name);
  return {
    name,
    firstName: first,
    lastName: last,
    email,
    phone: (session.customer_details?.phone || "").trim(),
    line1,
    line2: address?.line2?.trim() || "",
    city,
    state,
    stateName: US_STATES[state] || state,
    postalCode,
    country,
    countryName: country === "US" ? "United States" : country === "CA" ? "Canada" : country,
  };
}

export function printfulBodies(externalId: string, to: ShipTo, items: SupplierItem[]) {
  const recipient = {
    name: to.name,
    email: to.email,
    phone: to.phone || undefined,
    address1: to.line1,
    address2: to.line2 || undefined,
    city: to.city,
    state_code: to.state,
    state_name: to.stateName,
    country_code: to.country,
    country_name: to.countryName,
    zip: to.postalCode,
  };
  const mapped = items.map((item) => ({ item, syncId: parseSyncVariant(item.variantId) }));
  return {
    v2: {
      external_id: externalId,
      shipping: "STANDARD",
      recipient,
      order_items: mapped.map(({ item, syncId }) => ({
        source: "sync",
        sync_variant_id: syncId,
        quantity: item.qty,
        name: item.name,
        retail_price: item.unitPrice.toFixed(2),
        external_id: item.sku,
      })),
    },
    v1: {
      external_id: externalId,
      shipping: "STANDARD",
      recipient: {
        name: to.name,
        email: to.email,
        phone: to.phone || undefined,
        address1: to.line1,
        address2: to.line2 || undefined,
        city: to.city,
        state_code: to.state,
        country_code: to.country,
        zip: to.postalCode,
      },
      items: mapped.map(({ item, syncId }) => ({
        sync_variant_id: syncId,
        quantity: item.qty,
        name: item.name,
        retail_price: item.unitPrice.toFixed(2),
        sku: item.sku,
      })),
    },
  };
}

export function numericId(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

export function apliiqBody(externalId: string, to: ShipTo, items: SupplierItem[]) {
  const id = numericId(externalId);
  return {
    id,
    number: id,
    name: `#${externalId}`,
    order_number: id,
    line_items: items.map((item, index) => ({
      id: `${externalId}-${index + 1}`,
      title: item.name,
      name: `${item.name}, ${item.colorway}`,
      quantity: item.qty,
      price: item.unitPrice.toFixed(2),
      grams: 0,
      sku: item.variantId,
    })),
    shipping_address: {
      first_name: to.firstName,
      last_name: to.lastName,
      name: to.name,
      address1: to.line1,
      address2: to.line2 || undefined,
      phone: to.phone || undefined,
      city: to.city,
      zip: to.postalCode,
      province: to.stateName,
      province_code: to.state,
      country: to.countryName,
      country_code: to.country,
    },
    shipping_lines: [{ code: "standard" }],
  };
}

/**
 * Apliiq HMAC: base64(HMAC_SHA256(appId + timestamp + nonce + base64(body), sharedSecret)).
 * The shared secret is never placed on the request.
 */
export function apliiqAuthorization(
  appId: string,
  secret: string,
  body: string,
  nowSeconds?: number,
  nonce?: string,
): string {
  const rts = String(nowSeconds ?? Math.floor(Date.now() / 1000));
  const state = nonce ?? randomBytes(16).toString("hex");
  const bodyB64 = Buffer.from(body, "utf8").toString("base64");
  const data = `${appId}${rts}${state}${bodyB64}`;
  const sig = createHmac("sha256", secret).update(data).digest("base64");
  return `x-apliiq-auth ${rts}:${sig}:${appId}:${state}`;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  nowSeconds = Date.now() / 1000,
  tolerance = 300,
): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",").map((part) => part.trim());
  const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);
  const signatures = parts.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!timestamp || !signatures.length) return false;
  const age = Math.abs(nowSeconds - Number(timestamp));
  if (!Number.isFinite(age) || age > tolerance) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return signatures.some((signature) => safeEqual(expected, signature));
}

/** Hex HMAC-SHA256 of the raw body. Header: x-printful-signature (sha256= prefix optional). */
export function verifyPrintfulSignature(payload: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const given = header.trim().toLowerCase().replace(/^sha256=/, "");
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  return safeEqual(expected, given);
}

export function orderReceivedEmail(to: ShipTo, items: SupplierItem[]) {
      const lines = items.map((item) => `${item.name} x ${item.qty}`).join("\n");
  return {
    subject: "Your order is in the workroom",
    text: [
      `Hello ${to.firstName},`,
      "",
      "We have your order from Dorothy's Flower Shop.",
      "",
      lines,
      "",
      "Each hat is made to order. You will get a note with tracking when it ships.",
      "",
      "Dorothy's Flower Shop",
      SHOP.street,
      SHOP.town,
      SHOP.phone,
    ].join("\n"),
  };
}

export function trackingEmail(notice: ShipmentNotice) {
  const first = splitName(notice.name).first;
  const follow = notice.url ? [`Follow it here: ${notice.url}`, ""] : [];
  return {
    subject: "Your hat is on its way",
    text: [
      `Hello ${first},`,
      "",
      "Your order has left the workroom.",
      "",
      `Carrier: ${notice.carrier}`,
      `Tracking: ${notice.tracking}`,
      ...follow,
      "Dorothy's Flower Shop",
      SHOP.town,
    ].join("\n"),
  };
}

export function parseShipmentEvent(body: unknown): ShipmentNotice | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const type = String(record.type || record.event || "");
  if (type !== "package_shipped" && type !== "shipment_sent") return null;
  const data = (record.data && typeof record.data === "object" ? record.data : record) as Record<string, unknown>;
  const shipment = (data.shipment && typeof data.shipment === "object" ? data.shipment : data) as Record<string, unknown>;
  const order = (data.order && typeof data.order === "object" ? data.order : {}) as Record<string, unknown>;
  const recipient = (
    (order.recipient && typeof order.recipient === "object" ? order.recipient : null) ||
    (data.recipient && typeof data.recipient === "object" ? data.recipient : null) ||
    {}
  ) as Record<string, unknown>;
  const tracking = String(shipment.tracking_number || shipment.trackingNumber || data.tracking_number || "");
  const email = String(recipient.email || data.email || "");
  if (!tracking || !email) return null;
  return {
    type,
    email,
    name: String(recipient.name || ""),
    tracking,
    url: String(shipment.tracking_url || shipment.trackingUrl || data.tracking_url || ""),
    carrier: String(shipment.carrier || data.carrier || "Carrier"),
    externalId: String(order.external_id || data.external_id || data.order_external_id || ""),
  };
}

type FetchImpl = typeof fetch;

function printfulHeaders(env: Env): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${env.PRINTFUL_API_KEY}`,
    "Content-Type": "application/json",
  };
  if (env.PRINTFUL_STORE_ID) headers["X-PF-Store-Id"] = env.PRINTFUL_STORE_ID;
  return headers;
}

async function submitPrintful(
  externalId: string,
  to: ShipTo,
  items: SupplierItem[],
  env: Env,
  fetchImpl: FetchImpl,
): Promise<SubmitResult> {
  const key = env.PRINTFUL_API_KEY?.trim();
  const missingVariant = items.some((item) => !parseSyncVariant(item.variantId));
  if (!key || missingVariant) {
    return {
      provider: "printful",
      mode: "dry_run",
      reason: !key ? "missing_api_key" : "missing_variant",
    };
  }
  const bodies = printfulBodies(externalId, to, items);
  const headers = printfulHeaders(env);
  let version: "v2" | "v1" = "v2";
  let response = await fetchImpl("https://api.printful.com/v2/orders", {
    method: "POST",
    headers,
    body: JSON.stringify(bodies.v2),
  });
  if (!response.ok) {
    version = "v1";
    response = await fetchImpl("https://api.printful.com/orders", {
      method: "POST",
      headers,
      body: JSON.stringify(bodies.v1),
    });
  }
  if (!response.ok) {
    return {
      provider: "printful",
      mode: "rejected",
      version,
      status: response.status,
      transient: response.status >= 500,
    };
  }
  const json = (await response.json().catch(() => ({}))) as {
    data?: { id?: number | string };
    result?: { id?: number | string };
  };
  const id = json.data?.id ?? json.result?.id;
  if (env.PRINTFUL_CONFIRM_ORDERS === "true" && id != null) {
    const url = version === "v2"
      ? `https://api.printful.com/v2/orders/${id}/confirmation`
      : `https://api.printful.com/orders/${id}/confirm`;
    const confirm = await fetchImpl(url, { method: "POST", headers });
    if (!confirm.ok) {
      return {
        provider: "printful",
        mode: "rejected",
        reason: "confirm_failed",
        version,
        id,
        confirmed: false,
        confirmation: "held",
        status: confirm.status,
        transient: confirm.status >= 500,
      };
    }
    return {
      provider: "printful",
      mode: "submitted",
      version,
      id,
      confirmed: true,
      confirmation: "confirmed",
      status: confirm.status,
    };
  }
  return { provider: "printful", mode: "submitted", version, id, confirmed: false, confirmation: "held" };
}

async function submitApliiq(
  externalId: string,
  to: ShipTo,
  items: SupplierItem[],
  env: Env,
  fetchImpl: FetchImpl,
): Promise<SubmitResult> {
  const appId = env.APLIIQ_APP_ID?.trim();
  const secret = env.APLIIQ_SHARED_SECRET?.trim();
  const missingVariant = items.some((item) => !item.variantId);
  if (!appId || !secret || missingVariant) {
    return {
      provider: "apliiq",
      mode: "dry_run",
      reason: !appId || !secret ? "missing_api_key" : "missing_variant",
    };
  }
  const payload = JSON.stringify(apliiqBody(externalId, to, items));
  const response = await fetchImpl("https://api.apliiq.com/orders", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: apliiqAuthorization(appId, secret, payload),
    },
    body: payload,
  });
  if (!response.ok) {
    return {
      provider: "apliiq",
      mode: "rejected",
      status: response.status,
      transient: response.status >= 500,
    };
  }
  return { provider: "apliiq", mode: "submitted", status: response.status };
}

async function sendResend(
  env: Env,
  fetchImpl: FetchImpl,
  message: { to: string; subject: string; text: string },
): Promise<"sent" | "logged" | "failed"> {
  const key = env.RESEND_API_KEY?.trim();
  if (!key) return "logged";
  const from = env.RESEND_FROM?.trim() || "Dorothy's Flower Shop <orders@dorothysflower.shop>";
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: message.to, subject: message.subject, text: message.text }),
  });
  return response.ok ? "sent" : "failed";
}

function logHold(sessionId: string, reason: string, items: SupplierItem[]) {
  console.warn(JSON.stringify({
    event: "fulfillment_held",
    sessionId,
    reason,
    skus: items.map((item) => `${item.sku}x${item.qty}`),
  }));
}

export async function fulfillPaidSession(
  session: SessionLike,
  opts?: { fetchImpl?: FetchImpl; env?: Env },
): Promise<FulfillmentReport> {
  const env = opts?.env ?? process.env;
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const items = itemsFromMetadata(session.metadata, env);
  const to = shipToFromSession(session);
  const report: FulfillmentReport = {
    mode: "dry_run",
    items,
    printful: null,
    apliiq: null,
    email: "skipped",
    alerts: [],
  };
  const sessionId = session.id || "unknown";
  if (!items.length) {
    report.mode = "skipped";
    report.alerts.push("no_items");
    logHold(sessionId, "no_items", items);
    return report;
  }
  if (!to) {
    report.alerts.push("missing_address");
    logHold(sessionId, "missing_address", items);
    return report;
  }
  const groups = splitByProvider(items);
  if (groups.manual.length) report.alerts.push("manual_items");
  if (groups.printful.length) {
    report.printful = await submitPrintful(sessionId, to, groups.printful, env, fetchImpl);
    if (report.printful.mode !== "submitted") {
      report.alerts.push(`printful_${report.printful.reason || report.printful.mode}`);
      logHold(sessionId, `printful:${report.printful.reason || report.printful.mode}`, groups.printful);
    }
  }
  if (groups.apliiq.length) {
    report.apliiq = await submitApliiq(sessionId, to, groups.apliiq, env, fetchImpl);
    if (report.apliiq.mode !== "submitted") {
      report.alerts.push(`apliiq_${report.apliiq.reason || report.apliiq.mode}`);
      logHold(sessionId, `apliiq:${report.apliiq.reason || report.apliiq.mode}`, groups.apliiq);
    }
  }
  const ops = env.OPS_EMAIL?.trim() || env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  if (report.alerts.length && ops && env.RESEND_API_KEY) {
    await sendResend(env, fetchImpl, {
      to: ops,
      subject: `Fulfillment held for ${sessionId}`,
      text: [
        "A paid order could not be sent through.",
        "",
        `Session: ${sessionId}`,
        `Reasons: ${report.alerts.join(", ")}`,
        `Items: ${items.map((item) => `${item.name} x ${item.qty} (${item.provider})`).join("; ")}`,
        "A shipping address was collected at checkout.",
      ].join("\n"),
    });
  }
  const letter = orderReceivedEmail(to, items);
  report.email = await sendResend(env, fetchImpl, { to: to.email, ...letter });
  if (report.email === "logged") {
    console.info(JSON.stringify({ event: "order_email_logged", sessionId, subject: letter.subject }));
  }
  const modes = [report.printful?.mode, report.apliiq?.mode].filter(Boolean);
  if (modes.length && modes.every((mode) => mode === "submitted")) report.mode = "submitted";
  else if (modes.includes("submitted")) report.mode = "partial";
  else report.mode = "dry_run";
  return report;
}

export type Claim = "new" | "duplicate" | "in_progress";

function redisBase(env: Env): { url: string; token: string } | null {
  const url = env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

function redisKey(kind: "lease" | "done", id: string) {
  return encodeURIComponent(`dfs:${kind}:${id}`);
}

function redisHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function redisCommand(
  env: Env,
  fetchImpl: FetchImpl,
  path: string,
  method: "GET" | "POST",
): Promise<{ result?: string | number | null } | null> {
  const redis = redisBase(env);
  if (!redis) return null;
  const response = await fetchImpl(`${redis.url}${path}`, { method, headers: redisHeaders(redis.token) });
  if (!response.ok) return null;
  return (await response.json()) as { result?: string | number | null };
}

/**
 * A lease means "someone is working on this." A done mark means "it finished."
 * They are different keys so a crashed worker does not block the paid order for a month.
 */
export async function claimEvent(id: string, env: Env, fetchImpl: FetchImpl): Promise<Claim> {
  if (redisBase(env)) {
    try {
      const done = await redisCommand(env, fetchImpl, `/get/${redisKey("done", id)}`, "GET");
      if (done && done.result) return "duplicate";
      const lease = await redisCommand(
        env,
        fetchImpl,
        `/set/${redisKey("lease", id)}/1?NX=true&EX=${LEASE_SECONDS}`,
        "POST",
      );
      if (lease) return lease.result === "OK" ? "new" : "in_progress";
    } catch {
      /* fall through to the process-local lease */
    }
  }
  if (memoryDone.has(id)) return "duplicate";
  if (memoryLeases.has(id)) return "in_progress";
  memoryLeases.add(id);
  return "new";
}

/** Drop the lease only. The event can be claimed again. */
export async function releaseEvent(id: string, env: Env, fetchImpl: FetchImpl) {
  memoryLeases.delete(id);
  if (!redisBase(env)) return;
  await redisCommand(env, fetchImpl, `/del/${redisKey("lease", id)}`, "POST").catch(() => undefined);
}

/** Record success, then drop the lease. A retry after this is a duplicate. */
export async function completeEvent(id: string, env: Env, fetchImpl: FetchImpl) {
  memoryLeases.delete(id);
  memoryDone.add(id);
  if (!redisBase(env)) return;
  await redisCommand(env, fetchImpl, `/set/${redisKey("done", id)}/1?EX=${DONE_SECONDS}`, "POST").catch(() => undefined);
  await redisCommand(env, fetchImpl, `/del/${redisKey("lease", id)}`, "POST").catch(() => undefined);
}

export async function sendTrackingEmail(
  notice: ShipmentNotice,
  env: Env,
  fetchImpl: FetchImpl,
): Promise<"sent" | "logged" | "failed"> {
  const letter = trackingEmail(notice);
  const result = await sendResend(env, fetchImpl, { to: notice.email, ...letter });
  if (result === "logged") {
    console.info(JSON.stringify({
      event: "tracking_email_logged",
      externalId: notice.externalId,
      carrier: notice.carrier,
    }));
  }
  return result;
}

type WebhookResult = { status: number; body: Record<string, unknown> };

export async function handleStripeWebhook(
  raw: string,
  signature: string | null,
  env: Env,
  fetchImpl: FetchImpl = fetch,
): Promise<WebhookResult> {
  const secret = env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.warn(JSON.stringify({ event: "stripe_webhook", mode: "dry_run", reason: "missing_webhook_secret" }));
    return { status: 200, body: { received: true, mode: "dry_run" } };
  }
  if (!verifyStripeSignature(raw, signature, secret)) {
    return { status: 400, body: { error: "Invalid signature." } };
  }
  let event: { id?: string; type?: string; data?: { object?: SessionLike } };
  try {
    event = JSON.parse(raw);
  } catch {
    return { status: 400, body: { error: "Invalid payload." } };
  }
  const type = event.type || "";
  if (type !== "checkout.session.completed" && type !== "checkout.session.async_payment_succeeded") {
    return { status: 200, body: { received: true, ignored: true } };
  }
  const session = event.data?.object;
  if (!session) return { status: 200, body: { received: true, ignored: true } };
  if (session.payment_status !== "paid") {
    return { status: 200, body: { received: true, skipped: "unpaid" } };
  }
  const eventId = event.id || session.id || "";
  if (!eventId) return { status: 400, body: { error: "Missing event id." } };
  const claim = await claimEvent(eventId, env, fetchImpl);
  if (claim === "duplicate") return { status: 200, body: { received: true, duplicate: true } };
  if (claim === "in_progress") return { status: 500, body: { received: false, mode: "in_progress" } };
  try {
    const report = await fulfillPaidSession(session, { env, fetchImpl });
    const transient = report.printful?.transient || report.apliiq?.transient;
    if (transient) {
      await releaseEvent(eventId, env, fetchImpl);
      return { status: 500, body: { received: false, mode: "retry" } };
    }
    await completeEvent(eventId, env, fetchImpl);
    return { status: 200, body: { received: true, mode: report.mode } };
  } catch (error) {
    await releaseEvent(eventId, env, fetchImpl);
    console.error(JSON.stringify({
      event: "stripe_webhook_error",
      message: error instanceof Error ? error.message : "unknown",
    }));
    return { status: 500, body: { received: false } };
  }
}

export async function handlePrintfulWebhook(
  raw: string,
  signature: string | null,
  env: Env,
  fetchImpl: FetchImpl = fetch,
): Promise<WebhookResult> {
  const secret = env.PRINTFUL_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.warn(JSON.stringify({ event: "printful_webhook", mode: "dry_run", reason: "missing_webhook_secret" }));
    return { status: 200, body: { received: true, mode: "dry_run" } };
  }
  if (!verifyPrintfulSignature(raw, signature, secret)) {
    return { status: 400, body: { error: "Invalid signature." } };
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { status: 400, body: { error: "Invalid payload." } };
  }
  const notice = parseShipmentEvent(body);
  if (!notice) return { status: 200, body: { received: true, ignored: true } };
  const claimId = `printful:${notice.externalId}:${notice.tracking}`;
  const claim = await claimEvent(claimId, env, fetchImpl);
  if (claim === "duplicate") return { status: 200, body: { received: true, duplicate: true } };
  if (claim === "in_progress") return { status: 500, body: { received: false, mode: "in_progress" } };
  try {
    const email = await sendTrackingEmail(notice, env, fetchImpl);
    if (email === "failed") {
      await releaseEvent(claimId, env, fetchImpl);
      return { status: 500, body: { received: false, email } };
    }
    await completeEvent(claimId, env, fetchImpl);
    return { status: 200, body: { received: true, email } };
  } catch (error) {
    await releaseEvent(claimId, env, fetchImpl);
    console.error(JSON.stringify({
      event: "printful_webhook_error",
      message: error instanceof Error ? error.message : "unknown",
    }));
    return { status: 500, body: { received: false } };
  }
}
