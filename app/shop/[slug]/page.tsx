import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, bySlug, money, productKind } from "@/lib/products";
import { relatedCollection } from "@/lib/collection";
import { ApparelStage } from "@/components/ApparelStage";
import { CollectionStage } from "@/components/CollectionStage";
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

  const sameKind = PRODUCTS.filter((x) => x.slug !== p.slug && productKind(x) === productKind(p));
  const others = p.views?.length
    ? relatedCollection(p)
    : (sameKind.length ? sameKind : PRODUCTS.filter((x) => x.slug !== p.slug)).slice(0, 4);

  return (
    <div className="pt-[52px]">
      <JsonLd data={productJsonLd(p)} />
      <JsonLd data={breadcrumbJsonLd(p)} />

      {p.colorways?.length ? (
        <ApparelStage product={p} />
      ) : p.views?.length ? (
        <CollectionStage product={p} />
      ) : (
        <div className="gutter grid grid-cols-1 gap-3 pt-3 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
          <Gallery product={p} />
          <div className="lg:sticky lg:top-[68px] lg:h-fit lg:self-start lg:pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <h1>{p.name}</h1>
              <p className="tabular-nums text-mute">{money(p.price)}</p>
            </div>
            <p className="mt-4 max-w-text text-mute">{p.short}</p>
            <ProductBuy product={p} />
          </div>
        </div>
      )}

      <section className="gutter pt-16 sm:pt-24">
        {p.views?.length ? <h2 className="label mb-6 text-mute">You may also like</h2> : null}
        <ul className="grid grid-cols-2 gap-x-3 gap-y-10 pb-28 lg:grid-cols-4">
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
