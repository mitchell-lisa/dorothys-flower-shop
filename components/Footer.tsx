import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { SHOP } from "@/lib/products";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="gutter py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <nav aria-label="Shop">
            <h2 className="label text-mute">Shop</h2>
            <ul className="mt-3 space-y-1.5">
              <li>
                <Link href="/shop?kind=hats" className="link-quiet">Hats</Link>
              </li>
              <li>
                <Link href="/shop?kind=clothing" className="link-quiet">Clothing</Link>
              </li>
              <li>
                <Link href="/lookbook" className="link-quiet">Volume One</Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Explore">
            <h2 className="label text-mute">Explore</h2>
            <ul className="mt-3 space-y-1.5">
              <li><Link href="/about" className="link-quiet">The story</Link></li>
              <li><Link href="/archive" className="link-quiet">The archive</Link></li>
              <li><Link href="/garden" className="link-quiet">The garden</Link></li>
              <li>
                <Link href="/gnocchi" className="link-quiet">Pop-Pop&rsquo;s gnocchi</Link>
              </li>
              <li><Link href="/shipping" className="link-quiet">Shipping &amp; returns</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="label text-mute">The shop</h2>
            <address className="mt-3 not-italic text-mute">
              {SHOP.street}
              <br />
              {SHOP.town}
              <br />
              <a href={`mailto:${CONTACT_EMAIL}`} className="link-quiet">{CONTACT_EMAIL}</a>
              <br />
              <span>{SHOP.phone}</span>
              <span className="mt-2 block">{SHOP.phoneNote}</span>
            </address>
          </div>

          <div>
            <h2 className="label text-mute">Newsletter</h2>
            <div className="mt-3">
              <Newsletter />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-6 text-mute">
          <div className="flex flex-col gap-2 label sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} Dorothy&rsquo;s Flower Shop</p>
            <p>Glassboro, New Jersey</p>
          </div>
          <p className="mt-4 max-w-text">
            Archive photographs: Library of Congress, Prints and Photographs Division; Boston Public Library, Tichnor Brothers Collection (CC BY 2.0).
          </p>
        </div>
      </div>
    </footer>
  );
}
