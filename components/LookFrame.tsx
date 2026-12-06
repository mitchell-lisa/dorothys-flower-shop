import Image from "next/image";
import Link from "next/link";
import type { Plate } from "@/lib/lookbook";

export function PlateFrame({
  plate,
  ratio,
  sizes,
  priority = false,
}: {
  plate: Plate;
  ratio: string;
  sizes: string;
  priority?: boolean;
}) {
  const frame = (
    <div className={`relative w-full bg-bone ${ratio}`}>
      <Image
        src={plate.src}
        alt={plate.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={plate.fit === "contain" ? "object-contain p-10 sm:p-16" : "object-cover"}
      />
    </div>
  );
  if (!plate.href) return frame;
  return (
    <Link href={plate.href} className="block">
      {frame}
    </Link>
  );
}
