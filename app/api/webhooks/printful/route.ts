import { NextResponse } from "next/server";
import { handlePrintfulWebhook } from "@/lib/fulfillment";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-printful-signature") || req.headers.get("x-pf-signature");
  const result = await handlePrintfulWebhook(raw, signature, process.env);
  return NextResponse.json(result.body, { status: result.status });
}
