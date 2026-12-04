import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, bySlug, money } from "@/lib/products";
import { Gallery } from "@/components/Gallery";
import { ProductBuy } from "@/components/ProductBuy";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/schema";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return pageMeta({
    title: p.name,
    description: `${p.short} ${[p.blank, p.color].filter(Boolean).join(", ")}.`,
    path: `/shop/${p.slug}`,
    image: p.images.front,
  });
}

export default async function ProductPage({ params }: Params) {
  const p = bySlug((await params).slug);
  if (!p) notFound();

  const others = PRODUCTS.filter((x) => x.slug !== p.slug).slice(0, 4);
  const spec = [
    ["Blank", p.blank],
    ["Color", p.color],
    ["Fit", p.fit],
    ["Closure", p.closure],
    ["Decoration", p.decoration],
    ["Material", p.material],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="pt-[52px]">
      <JsonLd data={productJsonLd(p)} />
      <JsonLd data={breadcrumbJsonLd(p)} />

      <div className="gutter grid grid-cols-1 gap-3 pt-3 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <Gallery product={p} />

        <div className="lg:sticky lg:top-[68px] lg:h-fit lg:pt-1">
          <nav aria-label="Breadcrumb" className="label text-mute">
            <ol className="flex flex-wrap gap-x-2">
              <li><Link href="/" className="link-quiet">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/shop" className="link-quiet">Hats</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-ink">{p.name}</li>
            </ol>
          </nav>

          <div className="mt-4 flex items-baseline justify-between gap-4">
            <h1 className="label">{p.name}</h1>
            <p className="label tabular-nums text-mute">{money(p.price)}</p>
          </div>

          <p className="mt-5 text-mute">{p.short}</p>

          <ProductBuy product={p} />

          <div className="mt-10 border-t border-line pt-5">
            <h2 className="label text-mute">Details</h2>
            <ul className="mt-3 space-y-1.5 text-mute">
              {p.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-line pt-5">
            <h2 className="label text-mute">Specification</h2>
            <dl className="mt-3 space-y-1.5">
              {spec.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3">
                  <dt className="label pt-[3px] text-mute">{k}</dt>
                  <dd className="text-mute">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8 border-t border-line pt-5">
            <h2 className="label text-mute">The name</h2>
            <p className="mt-3 text-mute">{p.story}</p>
          </div>
        </div>
      </div>

      <section className="gutter pt-20 sm:pt-28">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="label">More</h2>
          <Link href="/shop" className="label link-quiet text-mute hover:text-ink">
            All hats
          </Link>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-10 pb-28 lg:grid-cols-4">
          {others.map((o) => (
            <li key={o.slug}>
              <ProductCard product={o} sizes="(min-width:1024px) 25vw, 50vw" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
