import { MakeupProducts } from "@/components/common/allProducts";
import Category, { makeupCategoryGroups } from "@/components/common/category";
import MakeupProductGrid from "@/components/common/makeupProductGrid";
import Searchbar from "@/components/common/searchbar";
import {
  getStoreProductPage,
  getStoreSubcategoryCounts,
} from "@/lib/store-products";

export const metadata = {
  title: "Makeup",
  description: "Explore makeup products and compare available sizes and prices at Zenlora.",
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MakeupPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const flag = valueOf(params.flag);
  const [page, counts] = await Promise.all([
    getStoreProductPage(
      {
        category: "makeup",
        type: valueOf(params.type),
        concern: valueOf(params.concern),
        search: valueOf(params.q),
        price: valueOf(params.price)?.split(",").filter(Boolean),
        isNewArrival: flag === "new" ? true : undefined,
        isOffer: flag === "offer" ? true : undefined,
        isBestSelling: flag === "best-selling" ? true : undefined,
      },
      valueOf(params.page),
    ),
    getStoreSubcategoryCounts("makeup"),
  ]);

  return (
    <MakeupProducts
      toolbar={<Searchbar placeholder="Search makeup" basePath="/makeup" />}
      sidebar={
        <Category
          groups={makeupCategoryGroups}
          counts={counts}
          basePath="/makeup"
          defaultOpen="Face"
        />
      }
    >
      <MakeupProductGrid {...page} />
    </MakeupProducts>
  );
}
