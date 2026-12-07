import { NextResponse } from "next/server";
import { handleStripeWebhook } from "@/lib/fulfillment";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  const result = await handleStripeWebhook(raw, req.headers.get("stripe-signature"), process.env);
  return NextResponse.json(result.body, { status: result.status });
}
