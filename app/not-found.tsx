import Image from "next/image";
import Link from "next/link";
import { featuredSlide } from "@/lib/family-slides";

const BAND = featuredSlide("b14-08");

export default function NotFound() {
  return (
    <div className="gutter flex min-h-[70svh] flex-col items-start justify-center py-24 pt-[52px]">
      <h1 className="label">Nothing here</h1>
      <p className="mt-5 max-w-text text-mute">
        That page has been put away. Families lose things. The hats are still in the shop.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/shop" className="btn btn-solid">See the hats</Link>
        <Link href="/archive" className="btn btn-ghost">The archive</Link>
      </div>

      <figure className="mt-14 w-full max-w-xl">
        <div className="well aspect-[3/2]">
          <Image
            src={BAND.src}
            alt="A family photograph"
            fill
            sizes="(min-width:640px) 36rem, 100vw"
            className="object-cover"
          />
        </div>
        {BAND.date ? <p className="mt-3 text-mute">{BAND.date}</p> : null}
      </figure>
    </div>
  );
}
