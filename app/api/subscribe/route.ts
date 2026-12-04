import { NextResponse } from "next/server";
import { CHECKOUT_BAD_REQUEST_MESSAGE } from "@/lib/copy";

export const runtime = "nodejs";

/**
 * Mailing list.
 *
 * A valid address is always thanked. It is stored in Buttondown when
 * BUTTONDOWN_API_KEY is set. Otherwise the signup is logged, and forwarded
 * to the shop inbox when Resend is configured, so it is not dropped quietly.
 */
export async function POST(req: Request) {
  let email = "";
  let source = "";
  try {
    const body = await req.json();
    email = String(body?.email ?? "").trim().toLowerCase();
    source = String(body?.source ?? "");
  } catch {
    return NextResponse.json({ error: CHECKOUT_BAD_REQUEST_MESSAGE }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "That doesn't look like an email address." }, { status: 400 });
  }

  const key = process.env.BUTTONDOWN_API_KEY;
  if (key) {
    const res = await fetch("https://api.buttondown.email/v1/subscribers", {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok && res.status !== 400) {
      return NextResponse.json({ error: "Could not add you just now. Please try again." }, { status: 502 });
    }
  } else {
    console.warn(JSON.stringify({
      event: "subscribe_unstored",
      email,
      note: "BUTTONDOWN_API_KEY is not set. The signup was acknowledged and logged.",
    }));
    const resend = process.env.RESEND_API_KEY;
    const inbox = process.env.OPS_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL;
    if (resend && inbox) {
      const from = process.env.RESEND_FROM || "Dorothy's Flower Shop <orders@dorothysflower.shop>";
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: inbox,
          subject: "New note from the shop list",
          text: `${email} asked to hear from Dorothy's Flower Shop.`,
        }),
      }).catch(() => undefined);
    }
  }

  const message = source === "access"
    ? "We will write when the shop opens."
    : "You're on the list. We will be in touch.";
  return NextResponse.json({ message });
}
