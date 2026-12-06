import { Crumb } from "./Crumb";

export function ArchiveTitle({
  crumb,
  title,
  meta,
}: {
  crumb?: { href?: string; label: string }[];
  title: string;
  meta?: string;
}) {
  return (
    <div className="gutter border-b border-rule py-4">
      {crumb ? <Crumb items={crumb} /> : null}
      <div className={`flex items-end justify-between gap-4 ${crumb ? "mt-4" : ""}`}>
        <h1 className="max-w-[40rem] text-balance font-serif text-[1.65rem] font-medium leading-tight sm:text-[2rem]">
          {title}
        </h1>
        {meta ? <p className="label mb-1 shrink-0 tabular-nums text-mute">{meta}</p> : null}
      </div>
    </div>
  );
}
