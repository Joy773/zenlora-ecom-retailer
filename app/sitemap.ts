import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { connectMongoose } from "@/lib/mongoose";
import { siteUrl } from "@/lib/site-url";
import { Product } from "@/models/Product";
import { mainCategories, subcategoryList } from "@/lib/product-categories";
import { collectionPath } from "@/lib/catalog-paths";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  await connectMongoose();
  const products = await Product.find()
    .select("seoSlug updatedAt category subcategory isOffer isNewArrival")
    .lean();
  const pages = ["/", "/about", "/faq", "/Refund-Exchange"];
  if (products.some((product) => product.isOffer)) pages.push("/offers");
  if (products.some((product) => product.isNewArrival)) pages.push("/new-arrivals");
  const populated = new Set(products.flatMap((product) =>
    subcategoryList(product.subcategory).map((key) => product.category + ":" + key)
  ));
  for (const category of mainCategories) {
    if (!products.some((product) => product.category === category.value)) continue;
    pages.push(collectionPath(category.value));
    for (const item of category.groups.flatMap((group) => group.items)) {
      if (populated.has([category.value, item.param, item.value].join(":"))) {
        pages.push(collectionPath(category.value, item));
      }
    }
  }
  return [
    ...pages.map((path) => ({ url: new URL(path, siteUrl).href })),
    ...products.map((product) => ({
      url: new URL(`/product/${encodeURIComponent(product.seoSlug?.trim() || String(product._id))}`, siteUrl).href,
      lastModified: product.updatedAt,
    })),
  ];
}
