import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClearCart } from "@/components/ClearCart";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Thank you",
  description: "Your order from Dorothy's Flower Shop is in the workroom.",
  path: "/success",
  noIndex: true,
});

export const dynamic = "force-dynamic";

type Search = { searchParams: Promise<{ session_id?: string }> };

export default async function SuccessPage({ searchParams }: Search) {
  const { session_id: sessionId } = await searchParams;
  if (!sessionId || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) redirect("/shop");

  const key = process.env.STRIPE_SECRET_KEY;
  if (key) {
    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) redirect("/shop");
    const session = await res.json();
    if (session.payment_status !== "paid" && session.status !== "complete") redirect("/shop");
  }

  return (
    <div className="gutter flex min-h-[70svh] flex-col items-start justify-center pt-[52px]">
      <ClearCart />
      <h1 className="label">Order received</h1>
      <p className="mt-5 max-w-text text-mute">
        A receipt is on its way to your inbox. Hats are made to order in New Jersey.
        You will get a note when yours ships.
      </p>
      <Link href="/shop" className="btn btn-ghost mt-8">Back to the shop</Link>
    </div>
  );
}
