import { collectionPath } from "@/lib/catalog-paths";
import { mainCategories } from "@/lib/product-categories";
import { deliveryFees, deliverySummary } from "@/lib/delivery";
import { listingPrice } from "@/models/Product";
import { siteUrl } from "@/lib/site-url";
import type { StoreProduct } from "@/lib/store-products";

const store = {
  "@type": "OnlineStore",
  "@id": new URL("/#store", siteUrl).href,
  name: "Zenlora",
  url: new URL("/", siteUrl).href,
  logo: new URL("/icon.jpg", siteUrl).href,
  areaServed: "Bangladesh",
  hasShippingService: {
    "@type": "ShippingService",
    name: "Delivery across Bangladesh",
    description: deliverySummary,
    shippingConditions: {
      "@type": "ShippingConditions",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "BD" },
      // Google cannot distinguish Dhaka city from the rest of Bangladesh.
      shippingRate: {
        "@type": "MonetaryAmount",
        currency: "BDT",
        maxValue: Math.max(deliveryFees.dhaka, deliveryFees.outsideDhaka),
      },
    },
  },
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "BD",
    merchantReturnLink: new URL("/Refund-Exchange", siteUrl).href,
  },
  email: "zenlorabd@gmail.com",
  telephone: "+8801355333681",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Mirpur 2",
    addressLocality: "Dhaka",
    postalCode: "1216",
    addressCountry: "BD",
  },
  sameAs: [
    "https://www.facebook.com/Zenlora321",
    "https://www.instagram.com/zenlora9",
  ],
};

export function storeSchema() {
  return { "@context": "https://schema.org", ...store };
}

export function websiteSchema(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Zenlora",
    url: store.url,
    description,
    publisher: store,
  };
}

export function aboutPageSchema(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Zenlora",
    url: new URL("/about", siteUrl).href,
    description,
    mainEntity: store,
  };
}

export function productSchema(product: StoreProduct) {
  const url = new URL(product.href, siteUrl).href;
  const offers = product.sizePrices.flatMap((variant) => {
    const price = listingPrice(variant);
    if (price === null) return [];

    const available = product.quantity > 0 && product.inStock && variant.inStock;
    return [{
      "@type": "Offer",
      name: variant.size,
      url,
      price,
      priceCurrency: "BDT",
      availability: available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    }];
  });

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    url,
    name: product.name,
    description: product.description || undefined,
    image: product.image || undefined,
    offers: offers.length ? offers : undefined,
  };
}

export function faqSchema(entries: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: new URL("/faq", siteUrl).href,
    mainEntity: entries.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export type Breadcrumb = { name: string; path: string };

export function breadcrumbSchema(current: Breadcrumb, parents: Breadcrumb[] = []) {
  const trail = [{ name: "Home", path: "/" }, ...parents, current];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, siteUrl).href,
    })),
  };
}

export function productBreadcrumbParents(product: Pick<StoreProduct, "category" | "subcategory">) {
  const department = mainCategories.find(({ value }) => value === product.category);
  if (!department) return [];

  const parents = [{ name: department.label, path: collectionPath(department.value) }];
  const matches = department.groups.flatMap((group) => group.items).filter(
    (item) => product.subcategory.includes(`${item.param}:${item.value}`),
  );
  // Choose one stable product type before falling back to a shopping concern.
  const collection = matches.find((item) => item.param === "type") ?? matches[0];
  if (collection) {
    parents.push({ name: collection.label, path: collectionPath(department.value, collection) });
  }
  return parents;
}

export function serializeJsonLd(schema: object) {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
