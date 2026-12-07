import type { Metadata } from "next";
import { ArchiveGrid } from "@/components/ArchiveGrid";
import { archiveTiles } from "@/lib/archive-roll";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "The archive",
  description: "Photographs the family kept.",
  path: "/archive",
  image: "/archive/sign.webp",
});

export default function ArchivePage() {
  const tiles = archiveTiles();
  return (
    <div className="px-1 pb-16 pt-[56px] sm:px-2">
      <h1 className="sr-only">The archive</h1>
      <ArchiveGrid tiles={tiles} />
    </div>
  );
}
