import Image from "next/image";
import Link from "next/link";
import { bySlug } from "@/lib/products";
import type { LookFrame as Frame } from "@/lib/lookbook";

export function FrameFigure({
  frame,
  ratio,
  sizes,
  priority = false,
  padCaption = false,
}: {
  frame: Frame;
  ratio: string;
  sizes: string;
  priority?: boolean;
  padCaption?: boolean;
}) {
  const hat = frame.hat ? bySlug(frame.hat) : undefined;
  return (
    <figure>
      <div className={`well ${ratio}`}>
        <Image
          src={frame.src}
          alt={frame.alt}
          fill
          priority={priority}
          sizes={sizes}
          className={frame.fit === "contain" ? "object-contain p-8 sm:p-12" : "object-cover"}
        />
      </div>
      <figcaption className={`mt-3 label ${padCaption ? "gutter" : ""}`}>
        {hat ? (
          <Link href={`/shop/${hat.slug}`} className="link-quiet">
            {hat.name}, {hat.color}
          </Link>
        ) : (
          <span>Volume One</span>
        )}
        <span className="mt-1 block text-mute">{frame.caption}</span>
      </figcaption>
    </figure>
  );
}
