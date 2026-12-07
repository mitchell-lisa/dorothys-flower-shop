import { CONTACT_EMAIL, SITE } from "./site";
import { SHIPPING_FLAT, SHOP, type Product } from "./products";

export function storeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Store", "LocalBusiness"],
    name: "Dorothy's Flower Shop",
    url: SITE,
    image: `${SITE}/archive/sign.webp`,
    email: CONTACT_EMAIL,
    address: {
      "@type": "PostalAddress",
      streetAddress: SHOP.street,
      addressLocality: "Glassboro",
      addressRegion: "NJ",
      addressCountry: "US",
    },
    description:
      "Dorothy's Flower Shop in Glassboro, New Jersey. Hats and the Family Archive Collection, made to order.",
  };
}

export function productJsonLd(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short,
    image: (p.views?.length ? p.views : [p.images.front, p.images.angle]).map((src) => `${SITE}${src}`),
    sku: p.fulfillment.sku,
    color: p.color,
    brand: { "@type": "Brand", name: "Dorothy's Flower Shop" },
    offers: {
      "@type": "Offer",
      url: `${SITE}/shop/${p.slug}`,
      price: p.price,
      priceCurrency: "USD",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: SHIPPING_FLAT,
          currency: "USD",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "US",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 2,
            maxValue: 5,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 3,
            maxValue: 4,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 30,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      },
    },
  };
}

export function breadcrumbJsonLd(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/shop` },
      { "@type": "ListItem", position: 3, name: p.name, item: `${SITE}/shop/${p.slug}` },
    ],
  };
}
