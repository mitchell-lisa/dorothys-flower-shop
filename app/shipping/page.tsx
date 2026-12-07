import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { featuredSlide } from "@/lib/family-slides";
import { CONTACT_EMAIL } from "@/lib/site";
import { SHOP } from "@/lib/products";
import { pageMeta } from "@/lib/meta";

const BAND = featuredSlide("b13-33");

export const metadata: Metadata = pageMeta({
  title: "Shipping & Returns",
  description: "How Dorothy's Flower Shop packs, posts, and puts things right. Made to order in Glassboro, New Jersey.",
  path: "/shipping",
  image: BAND.src,
});

const BLOCKS: [string, string[]][] = [
  ["Shipping", [
    "Flat $6 anywhere in the United States. Free on orders over $100.",
    "Hats are made to order. Embroidery takes a few working days, then the parcel ships. You will get a tracking note when yours goes out.",
    "Packed and posted from Glassboro, New Jersey. Canada is $6 flat as well, and takes longer.",
  ]],
  ["Returns", [
    "Thirty days. Unworn, with the sticker still on the bill, and we will refund it in full.",
    "If we sent the wrong hat, or it arrives with a fault, write to us and we will reprint it or refund it. Return postage is on you unless the mistake was ours.",
    `Write to ${CONTACT_EMAIL} first so we know it is coming.`,
  ]],
  ["Sizing", [
    "Every hat here is one size and adjustable, and fits most adult heads.",
    "High and flat: The Marine, RI, and Closing Time.",
    "Mid profile, with a pre-curved or slightly curved visor: Drive Through, Retro Green, Working Mans, Water Your Flowers, and Thornhill.",
    "Low and curved: Wine, Evergreen, and Tobacco.",
  ]],
  ["Care", [
    "Spot clean with cool water and a soft brush. Air dry, right side up, away from a radiator.",
    "Not the dishwasher. People do this. Please don't.",
  ]],
];

export default function ShippingPage() {
  return (
    <div className="pt-[52px]">
      <div className="gutter border-b border-line py-4">
        <h1 className="label">Shipping &amp; returns</h1>
      </div>

      <div className="relative h-[42vh] min-h-[280px] w-full bg-bone">
        <Image
          src={BAND.src}
          alt="A family photograph"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {BAND.date ? <p className="gutter py-3 text-mute">{BAND.date}</p> : null}

      <div className="gutter grid gap-x-10 gap-y-12 pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {BLOCKS.map(([title, paras]) => (
          <section key={title}>
            <h2 className="label border-b border-line pb-3">{title}</h2>
            <div className="prose-quiet mt-4 text-mute">
              {paras.map((t) => <p key={t}>{t}</p>)}
            </div>
          </section>
        ))}
      </div>

      <p className="gutter max-w-text py-20 text-mute">
        Anything else, write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="link-on">{CONTACT_EMAIL}</a>
        , or call the original shop line {SHOP.phone}, or just{" "}
        <Link href="/shop" className="link-on">go look at the hats</Link>.
      </p>
    </div>
  );
}
