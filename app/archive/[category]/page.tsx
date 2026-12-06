import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchiveTitle } from "@/components/archive/ArchiveTitle";
import { Arrange } from "@/components/archive/Arrange";
import { Mount } from "@/components/archive/Mount";
import { countLabel } from "@/lib/slide-media";
import { allCategories, categoryBySlug, eventsIn } from "@/lib/slides";

type Params = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const info = categoryBySlug(category);
  if (!info) return {};
  return {
    title: info.name,
    description: `${info.name} from the family slide archive. ${countLabel(info.count)}, ${info.span}.`,
  };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const info = categoryBySlug(category);
  if (!info) notFound();
  const events = eventsIn(info.slug);

  return (
    <>
      <ArchiveTitle
        crumb={[
          { href: "/archive", label: "The archive" },
          { label: info.name },
        ]}
        title={info.name}
        meta={String(info.count)}
      />

      <section className="gutter pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="max-w-text text-mute">
            {countLabel(info.count)}, {info.span}. Each title is one roll, or one afternoon.
          </p>
          <Arrange category={info.slug} current="event" />
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {events.map((event, i) => (
            <li key={event.slug}>
              <Link
                href={`/archive/${info.slug}/${event.slug}`}
                className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <Mount slide={event.cover} decorative priority={i < 2} />
                <span className="mt-3 block font-serif text-[1.05rem] leading-snug">
                  {event.name}
                </span>
                <span className="mt-1 block label-sm text-mute">
                  {countLabel(event.count)} · {event.span}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
