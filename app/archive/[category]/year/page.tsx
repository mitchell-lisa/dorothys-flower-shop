import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchiveTitle } from "@/components/archive/ArchiveTitle";
import { Arrange } from "@/components/archive/Arrange";
import { SlideGrid } from "@/components/archive/SlideGrid";
import { countLabel, groupByYear } from "@/lib/slide-media";
import { allCategories, categoryBySlug, slidesInCategory } from "@/lib/slides";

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
    title: `${info.name}, by year`,
    description: `${info.name} from the family slide archive, grouped by year. ${countLabel(info.count)}, ${info.span}.`,
  };
}

export default async function CategoryYearPage({ params }: Params) {
  const { category } = await params;
  const info = categoryBySlug(category);
  if (!info) notFound();
  const groups = groupByYear(slidesInCategory(info.slug));

  return (
    <>
      <ArchiveTitle
        crumb={[
          { href: "/archive", label: "The archive" },
          { href: `/archive/${info.slug}`, label: info.name },
          { label: "By year" },
        ]}
        title={info.name}
        meta={String(info.count)}
      />

      <section className="gutter pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="max-w-text text-mute">
            {countLabel(info.count)}, gathered by the year on the mount. Undated
            slides stay at the end.
          </p>
          <Arrange category={info.slug} current="year" />
        </div>

        {groups.map((group) => (
          <section key={group.key} className="pt-12" aria-labelledby={`year-${group.key}`}>
            <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
              <h2 id={`year-${group.key}`} className="label">
                {group.label}
              </h2>
              <p className="label tabular-nums text-mute">{group.slides.length}</p>
            </div>
            <div className="mt-8">
              <SlideGrid slides={group.slides} preview={24} />
            </div>
          </section>
        ))}
      </section>
    </>
  );
}
