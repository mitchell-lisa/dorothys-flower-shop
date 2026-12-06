import Link from "next/link";

/** By event / by year. Real routes, so both arrangements are static pages. */
export function Arrange({
  category,
  current,
}: {
  category: string;
  current: "event" | "year";
}) {
  const eventHref = `/archive/${category}`;
  const yearHref = `/archive/${category}/year`;
  const item = (href: string, label: string, on: boolean) =>
    on ? (
      <span className="link-on text-ink" aria-current="page">
        {label}
      </span>
    ) : (
      <Link href={href} className="link-quiet">
        {label}
      </Link>
    );

  return (
    <p className="label">
      {item(eventHref, "By event", current === "event")}
      <span className="px-2 text-mute" aria-hidden>
        ·
      </span>
      {item(yearHref, "By year", current === "year")}
    </p>
  );
}
