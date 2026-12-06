import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchiveTitle } from "@/components/archive/ArchiveTitle";
import { SlideGrid } from "@/components/archive/SlideGrid";
import { countLabel } from "@/lib/slide-media";
import { allEvents, eventBySlug, neighborEvents } from "@/lib/slides";

type Params = { params: Promise<{ category: string; event: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allEvents().map((e) => ({ category: e.categorySlug, event: e.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, event } = await params;
  const found = eventBySlug(category, event);
  if (!found) return {};
  return {
    title: found.info.name,
    description: `${found.info.name}. ${countLabel(found.info.count)} from the family slide archive, ${found.info.span}.`,
  };
}

export default async function EventPage({ params }: Params) {
  const { category, event } = await params;
  const found = eventBySlug(category, event);
  if (!found) notFound();
  const { info, slides } = found;
  const { prev, next } = neighborEvents(info.categorySlug, info.slug);

  return (
    <>
      <ArchiveTitle
        crumb={[
          { href: "/archive", label: "The archive" },
          { href: `/archive/${info.categorySlug}`, label: info.category },
          { label: info.name },
        ]}
        title={info.name}
        meta={String(info.count)}
      />

      <section className="gutter pt-8">
        <p className="max-w-text text-mute">
          {countLabel(info.count)}, {info.span}. {info.category}.
        </p>
        <div className="mt-8">
          <SlideGrid slides={slides} />
        </div>
      </section>

      {(prev || next) && (
        <nav
          aria-label="More events"
          className="gutter mt-16 flex flex-col gap-8 border-t border-rule pt-8 sm:flex-row sm:items-start sm:justify-between"
        >
          {prev ? (
            <Link
              href={`/archive/${info.categorySlug}/${prev.slug}`}
              className="block max-w-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <span className="label-sm text-mute">Previous</span>
              <span className="mt-2 block font-serif text-[1.15rem] leading-snug">{prev.name}</span>
            </Link>
          ) : null}
          {next ? (
            <Link
              href={`/archive/${info.categorySlug}/${next.slug}`}
              className={`block max-w-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                prev ? "sm:ml-auto sm:text-right" : ""
              }`}
            >
              <span className="label-sm text-mute">Next</span>
              <span className="mt-2 block font-serif text-[1.15rem] leading-snug">{next.name}</span>
            </Link>
          ) : null}
        </nav>
      )}
    </>
  );
}
