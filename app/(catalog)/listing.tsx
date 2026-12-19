import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { publicPageMetadata } from "@/lib/social-metadata";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { CategoryListing } from "@/components/common/allProducts";
import Category from "@/components/common/category";
import CategoryProductGrid from "@/components/common/categoryProductGrid";
import Searchbar from "@/components/common/searchbar";
import { collectionPath, collectionSlug, departmentFor, type Department } from "@/lib/catalog-paths";
import { getStoreProductPage, getStoreSubcategoryCounts } from "@/lib/store-products";

type Listing = Department | "offers" | "new-arrivals";
type Query = Record<string, string | string[] | undefined>;
type Props = {
  params: Promise<{ subcategory?: string }>;
  searchParams: Promise<Query>;
};

const descriptions = {
  skincare: "Browse cleansers, serums, moisturizers and sunscreen at Zenlora.",
  haircare: "Browse shampoos, conditioners, hair oils and styling products at Zenlora.",
  makeup: "Explore makeup for face, eyes and lips, plus brushes and beauty tools at Zenlora.",
  offers: "Browse current offers on skincare, haircare and makeup at Zenlora.",
  "new-arrivals": "Discover the latest additions to the Zenlora beauty collection.",
};

function first(value: Query[string]) {
  return Array.isArray(value) ? value[0] : value;
}

export function listingRoute(listing: Listing) {
  const category = listing === "offers" || listing === "new-arrivals" ? undefined : listing;
  const department = category && departmentFor(category);
  const options = department?.groups.flatMap((group) => group.items) ?? [];

  // Share the exact result set between metadata and the rendered product grid.
  const load = cache(async (slug: string | undefined, queryString: string) => {
    const query = new URLSearchParams(queryString);
    const option = options.find((item) => collectionSlug(item) === slug);
    if (slug && !option) notFound();

    if (category && (query.has("type") || query.has("concern"))) {
      const legacy = options.find((item) => query.get(item.param) === item.value);
      if (!legacy && !option) notFound();
      query.delete("type");
      query.delete("concern");
      permanentRedirect(collectionPath(category, option ?? legacy) + (query.size ? "?" + query : ""));
    }

    const path = category ? collectionPath(category, option) : "/" + listing;
    const title = option?.label ?? department?.label ?? (listing === "offers" ? "Offers" : "New Arrivals");
    const description = option
      ? `Shop ${title.toLowerCase()} at Zenlora. Compare prices and sizes in our ${category} collection with delivery across Bangladesh.`
      : descriptions[listing];
    const flag = category ? query.get("flag") : null;
    const [page, counts] = await Promise.all([
      getStoreProductPage({
        category,
        type: option?.param === "type" ? option.value : undefined,
        concern: option?.param === "concern" ? option.value : undefined,
        search: query.get("q") ?? undefined,
        price: query.get("price")?.split(",").filter(Boolean),
        isNewArrival: listing === "new-arrivals" || flag === "new" ? true : undefined,
        isOffer: listing === "offers" || flag === "offer" ? true : undefined,
        isBestSelling: flag === "best-selling" ? true : undefined,
      }, query.get("page") ?? undefined),
      category ? getStoreSubcategoryCounts(category) : undefined,
    ]);

    const filtered = ["q", "price", "flag", "sort"].some((key) => query.get(key));
    const paginated = page.currentPage > 1 && !filtered;
    const canonicalPath = paginated ? path + "?page=" + page.currentPage : path;
    const metadata: Metadata = {
      ...publicPageMetadata({
        path: canonicalPath,
        title: title + (option ? " in Bangladesh" : "") + (paginated ? " – Page " + page.currentPage : ""),
        description,
        product: filtered ? undefined : page.products.find((product) => product.image),
      }),
      robots: filtered || !page.products.length ? { index: false, follow: true } : undefined,
    };
    return { title, description, path, canonicalPath, page, counts, option, metadata };
  });

  async function resolve({ params, searchParams }: Props) {
    const [{ subcategory }, query] = await Promise.all([params, searchParams]);
    const values = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      values.set(key, first(value) ?? "");
    }
    return load(subcategory, values.toString());
  }

  async function generateMetadata(props: Props) {
    return (await resolve(props)).metadata;
  }

  async function Page(props: Props) {
    const { title, description, path, canonicalPath, page, counts, option } = await resolve(props);
    return (
      <>
        <BreadcrumbJsonLd
          name={title}
          path={canonicalPath}
          parents={department && option
            ? [{ name: department.label, path: collectionPath(department.value) }]
            : undefined}
        />
        <CategoryListing
          title={title}
          description={description}
          toolbar={<Searchbar key={path} placeholder={`Search ${title.toLowerCase()}`} basePath={path} />}
          sidebar={category && counts ? (
            <Category key={path} category={category} counts={counts} option={option} />
          ) : undefined}
        >
          <CategoryProductGrid {...page} basePath={path} />
        </CategoryListing>
      </>
    );
  }

  return { Page, generateMetadata };
}
