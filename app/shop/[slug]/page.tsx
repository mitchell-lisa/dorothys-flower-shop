import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, bySlug, productKind } from "@/lib/products";
import { relatedCollection } from "@/lib/collection";
import { ProductStage } from "@/components/ProductStage";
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

      <ProductStage product={p} />

      <section className="gutter pt-16 sm:pt-24">
        <h2 className="label mb-6 text-mute">You may also like</h2>
        <ul className="no-bar grid grid-flow-col auto-cols-[46%] gap-3 overflow-x-auto pb-28 lg:auto-cols-[calc(25%-18px)] lg:gap-6">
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
